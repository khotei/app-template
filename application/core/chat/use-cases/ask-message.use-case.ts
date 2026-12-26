import { Cause, Context, Effect, Layer, Struct, type Types } from 'effect'

import { DbTransaction } from '@app-template/packages/db'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { MessageAdmission } from '#chat/domain/message/message-admission'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { UserMessage } from '#chat/domain/message/message.model'
import type { AskLimitError } from '#chat/domain/run-limit/run-limit.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { QueuedRun, RunActiveError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatInitialized, UserMessageCreated } from '#chat/infra/queues/chat.events'
import { ChatInitializedQueue, UserMessageCreatedQueue } from '#chat/infra/queues/chat.queues'
import { RunLimiter } from '#chat/services/run-limiter'

/** The chat the user asks in, by its id, of the user `userId` names. */
export type AskMessageWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** The user asks in one of their chats. */
export class AskMessageUseCase extends Context.Service<
  AskMessageUseCase,
  {
    /**
     * Asks the chat `where` names for a reply to `text`: reads the chat, checks it, then the limits
     * on an ask, then stores the message with its queued Run in one transaction, then sends the
     * message's event, and a new chat's initialization, whose refusal the ask ignores; returns the
     * message with the Run sent, or failed with the full text of SQS's refusal.
     */
    readonly ask: (
      where: AskMessageWhere,
      text: string,
    ) => Effect.Effect<UserMessage, AskLimitError | ChatNotFoundError | RunActiveError>
  }
>()('@app-template/application/core/chat/use-cases/AskMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const runs = yield* RunRepository
    const limiter = yield* RunLimiter
    const transaction = yield* DbTransaction
    const userMessages = yield* UserMessageCreatedQueue
    const initializations = yield* ChatInitializedQueue

    /** Stores the message, then its Run, whose row references it; answers the message once stored. */
    const storeMessage = Effect.fnUntraced(function* (admitted: UserMessage<QueuedRun>) {
      const message = yield* messages.insert(admitted)
      yield* runs.insert(message.run)
      return message
    }, transaction.run)

    /**
     * Uninterruptible whole: a client's abort after the Run commits would leave it queued with no
     * event, its chat busy and its retry refused.
     */
    const ask = Effect.fn('AskMessageUseCase.ask')(function* (
      where: AskMessageWhere,
      text: string,
    ) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const generated = yield* Effect.all(
        {
          message: MessageFactory.generateFields,
          run: RunFactory.generateFields,
        },
        { concurrency: 1 },
      )
      const admitted = yield* Effect.fromResult(
        MessageAdmission.createUserMessage(chat, { generated, text }),
      )
      yield* limiter.ensureWithinLimits(where.userId)
      const message = yield* storeMessage(admitted)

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
      const userMessage = new UserMessage({ ...message, run: sent })
      if (!ChatPolicy.isNew(chat)) return userMessage

      // A refusal ends nothing here: the ask goes on, the chat untitled.
      yield* initializations
        .send(new ChatInitialized(ids))
        .pipe(Effect.ignore({ log: 'Info', message: 'chat initialization skipped' }))
      return userMessage
    }, Effect.uninterruptible)

    return { ask }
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
