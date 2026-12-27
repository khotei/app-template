import { Cause, Context, Effect, Layer, Option, Struct, type Types } from 'effect'

import { DbTransaction } from '@app-template/packages/db'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat } from '#chat/domain/chat/chat.model'
import { MessageFactory } from '#chat/domain/message/message-factory'
import type { UserMessage } from '#chat/domain/message/message.model'
import type { AskLimitError } from '#chat/domain/run-limit/run-limit.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { QueuedRun } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatInitialized, UserMessageCreated } from '#chat/infra/queues/chat.events'
import { ChatInitializedQueue, UserMessageCreatedQueue } from '#chat/infra/queues/chat.queues'
import { RunLimiter } from '#chat/services/run-limiter'

/** A new chat's owner, and the title they gave it, if any. */
export type CreateChatFields = Types.Simplify<Pick<Chat, 'title' | 'userId'>>

/** The user creates a chat by asking its first message. */
export class CreateChatUseCase extends Context.Service<
  CreateChatUseCase,
  {
    /**
     * Creates the user's chat with its first message, `text`: checks the limits on an ask, then
     * stores the chat, the message and its queued Run in one transaction, then sends the message's
     * event and, for a chat given no title, its initialization, whose refusal the create ignores;
     * returns the chat with the Run sent, or failed with the full text of SQS's refusal.
     */
    readonly create: (fields: CreateChatFields, text: string) => Effect.Effect<Chat, AskLimitError>
  }
>()('@app-template/application/core/chat/use-cases/CreateChatUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const limiter = yield* RunLimiter
    const transaction = yield* DbTransaction
    const userMessages = yield* UserMessageCreatedQueue
    const initializations = yield* ChatInitializedQueue

    /** Stores the chat, then its message, then the message's Run: each row references the one before. */
    const storeChat = Effect.fnUntraced(function* (chat: Chat, message: UserMessage<QueuedRun>) {
      yield* chats.insert(chat)
      yield* messages.insert(message)
      yield* runs.insert(message.run)
    }, transaction.run)

    /** Uninterruptible whole, as the ask. */
    const create = Effect.fn('CreateChatUseCase.create')(function* (
      { title, userId }: CreateChatFields,
      text: string,
    ) {
      yield* limiter.ensureWithinLimits(userId)
      const generated = yield* Effect.all(
        {
          chat: ChatFactory.generateFields,
          message: MessageFactory.generateFields,
          run: RunFactory.generateFields,
        },
        { concurrency: 1 },
      )
      const chat = ChatFactory.buildChat({ ...generated.chat, title, userId })
      const { createdAt, id } = generated.message
      const queued = RunFactory.buildQueuedRun({ chatId: chat.id, id, userId }, generated.run)
      const message = MessageFactory.buildUserMessage(queued, { createdAt, text })
      yield* storeChat(chat, message)

      const ids = { ...Struct.pick(message, ['chatId', 'userId']), messageId: message.id }
      /*
       * Unheard, the Run would stay queued: SQS's refusal fails it as stored, with its full text.
       * One a worker finished meanwhile, as SQS took the event after all, dies on the write's guard.
       */
      const sent = yield* userMessages.send(new UserMessageCreated(ids)).pipe(
        Effect.as(message.run),
        Effect.catchTag('QueueError', (error) =>
          runs.update(RunFactory.moveToFailed(message.run, Cause.fail(error)), {
            status: [message.run.status],
          }),
        ),
      )
      const created = ChatFactory.buildChat({ ...chat, run: Option.some(sent) })
      if (ChatPolicy.isUntitled(created)) {
        // A refusal ends nothing here: the create goes on, the chat untitled.
        yield* initializations
          .send(new ChatInitialized(ids))
          .pipe(Effect.ignore({ log: 'Info', message: 'chat initialization skipped' }))
      }
      return created
    }, Effect.uninterruptible)

    return { create }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      RunLimiter.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
    ]),
  )
}
