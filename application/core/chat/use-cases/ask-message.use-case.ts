import { Cause, Context, Effect, Layer, Struct, type Types } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import { DbTransaction } from '@app-template/packages/db'
import { SchemaModel } from '@app-template/packages/schema'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { MessageAdmission } from '#chat/domain/message/message-admission'
import { type AskedMessage, UserMessage } from '#chat/domain/message/message.model'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { QueuedRun, type RunActiveError } from '#chat/domain/run/run.model'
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

    /** Stores the user's message, then the Run it queued, whose row references it. */
    const storeMessage = Effect.fnUntraced(function* (message: AskedMessage) {
      yield* messages.insert(message)
      yield* runs.insert(message.run)
    }, transaction.run)

    /**
     * Uninterruptible but for the limits' check: a client's abort after the Run commits would leave
     * it queued with no event, its chat busy and its retry refused. An interrupt that arrives
     * before the limits' check returns, during the chat's read included, ends the ask there with
     * nothing stored and nothing sent; from the transaction on, the ask runs to its end.
     */
    const ask = Effect.fn('AskMessageUseCase.ask')(function* (
      where: AskMessageWhere,
      text: string,
    ) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const createMessage = Effect.all({
        message: SchemaModel.generateMinted(UserMessage),
        run: SchemaModel.generateMinted(QueuedRun),
      }).pipe(
        Effect.flatMap((minted) =>
          Effect.fromResult(MessageAdmission.createUserMessage(chat, { minted, text })),
        ),
      )

      /*
       * Made twice. First for its refusal alone, as the chat's comes before a limit's; then, once
       * the limits are checked, for the message stored: a Run dated before that wait could be older
       * than one a rival stored during it, and a chat's newest Run is the one a worker takes.
       */
      yield* createMessage
      yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
      const message = yield* createMessage
      yield* storeMessage(message)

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
