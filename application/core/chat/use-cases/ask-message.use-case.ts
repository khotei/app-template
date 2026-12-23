import { Cause, Context, Effect, Layer, Struct, type Types } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import { DbTransaction } from '@app-template/packages/db'

import { type AskableChat, ChatAsk } from '#chat/domain/chat/chat-ask'
import type { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { AskedMessage, UserMessage } from '#chat/domain/message/message.model'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import type { RunActiveError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatInitialized, UserMessageCreated } from '#chat/infra/queues/chat.events'
import { ChatInitializedQueue, UserMessageCreatedQueue } from '#chat/infra/queues/chat.queues'
import { RunLimiter } from '#chat/services/run-limiter'

/** The chat the user asks in, by its id, of the user `userId` names. */
export type AskMessageWhere = Types.Simplify<Pick<UserMessage, 'chatId' | 'userId'>>

/** The user asks in one of their chats. */
export class AskMessageUseCase extends Context.Service<
  AskMessageUseCase,
  {
    /**
     * Asks the chat `where` names for a reply to `text`: reads the chat, checks the limits on an
     * ask and the chat, then stores the message with its queued Run in one transaction, then sends the message's event, and a
     * new chat's initialization, whose refusal the ask ignores; returns the message with the Run
     * sent, or failed with the full text of SQS's refusal.
     */
    readonly ask: (
      where: AskMessageWhere,
      text: string,
    ) => Effect.Effect<
      UserMessage,
      | ChatNotFoundError
      | LlmUsageGlobalBudgetReachedError
      | LlmUsageLimitReachedError
      | RunActiveError
      | RunLimitReachedError
    >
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

    /** The user's message `text` in the chat `askable`, stored with its queued Run. */
    const createMessage = Effect.fnUntraced(function* (askable: AskableChat, text: string) {
      const stored = yield* messages.insert(ChatAsk.buildMessageFields(askable, text))
      const run = yield* runs.insert(RunFactory.queue(stored))
      return new AskedMessage({ ...stored, run })
    }, transaction.run)

    /**
     * Uninterruptible whole: a client's abort after the Run commits would leave it queued with no
     * event, its chat busy and its retry refused. The limits' check alone stays interruptible: an
     * abort there stores nothing.
     */
    const ask = Effect.fn('AskMessageUseCase.ask')(function* (
      where: AskMessageWhere,
      text: string,
    ) {
      const chat = yield* chats.getOne({ id: where.chatId, userId: where.userId })
      yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
      const askable = yield* Effect.fromResult(ChatAsk.ensureAllowed(chat))
      const message = yield* createMessage(askable, text)

      const ids = { ...Struct.pick(message, ['chatId', 'userId']), messageId: message.id }
      // Unheard, the Run would stay queued: SQS's refusal fails it as stored, with its full text.
      const sent = yield* userMessages.send(new UserMessageCreated(ids)).pipe(
        Effect.as(message.run),
        Effect.catchTag('QueueError', (error) =>
          runs.update(RunFactory.fail(message.run, Cause.fail(error)), {
            id: message.run.id,
            status: [message.run.status],
          }),
        ),
      )
      const userMessage = new UserMessage({ ...message, run: sent })
      if (!ChatAsk.isNew(askable)) return userMessage

      // A refusal settles nothing here: the ask goes on, the chat untitled.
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
