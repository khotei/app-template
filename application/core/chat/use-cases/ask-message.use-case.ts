import { Context, Effect, Layer, Struct, type Types } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import { DbTransaction } from '@app-template/packages/db'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import type { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { MessageAsk } from '#chat/domain/message/message-ask'
import { MessageFactory } from '#chat/domain/message/message-factory'
import { AskedMessage, UserMessage } from '#chat/domain/message/message.model'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import { QueuedRun, type RunActiveError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { ChatInitialized, UserMessageCreated } from '#chat/infra/queues/chat.events'
import { ChatInitializedQueue, UserMessageCreatedQueue } from '#chat/infra/queues/chat.queues'
import { ChatRead } from '#chat/use-cases/chat-read'
import { RunWrite } from '#chat/use-cases/run-write'
import { UserRunLimiter } from '#chat/use-cases/user-run-limiter'

/** The chat the user asks in, by its id, of the user `userId` names. */
export type AskMessageWhere = Types.Simplify<Pick<UserMessage, 'chatId' | 'userId'>>

/** The user asks in one of their chats. */
export class AskMessageUseCase extends Context.Service<
  AskMessageUseCase,
  {
    /**
     * Asks the chat `where` names for a reply to `text`: stores the message with its queued Run
     * in one transaction, the chat read inside it, then sends the message's event, and a new
     * chat's initialization, whose refusal the ask ignores; returns the message with the Run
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
    const transaction = yield* DbTransaction
    const userMessages = yield* UserMessageCreatedQueue
    const initializations = yield* ChatInitializedQueue

    /**
     * Uninterruptible whole: a client's abort after the Run commits would leave it queued with no
     * event, its chat busy and its retry refused.
     */
    const ask = Effect.fn('AskMessageUseCase.ask')(function* (
      where: AskMessageWhere,
      text: string,
    ) {
      const { asked, isNew } = yield* Effect.gen(function* () {
        const chat = yield* ChatRead.getChat(chats, { id: where.chatId, userId: where.userId })
        const message = yield* SchemaRowCodec.makeInsert(UserMessage)(
          MessageFactory.ask(chat, text),
        )
        const queued = yield* Effect.fromResult(MessageAsk.decide(chat, message.set))
        const run = yield* SchemaRowCodec.makeInsert(QueuedRun)(queued)

        yield* messages.insert(message.row)
        yield* runs.insert(run.row)
        return {
          asked: new AskedMessage({ ...message.set, run: new QueuedRun(run.set) }),
          isNew: ChatPolicy.isNew(chat),
        }
      }).pipe(transaction.run)

      const ids = { ...Struct.pick(asked, ['chatId', 'userId']), messageId: asked.id }
      const sent = yield* userMessages
        .send(new UserMessageCreated(ids))
        .pipe(RunWrite.failOnRefusal(runs, asked.run))
      const message = new UserMessage({ ...asked, run: sent })
      if (!isNew) return message

      // A refusal settles nothing here: the ask goes on, the chat untitled.
      yield* initializations
        .send(new ChatInitialized(ids))
        .pipe(Effect.ignore({ log: 'Info', message: 'chat initialization skipped' }))
      return message
    }, Effect.uninterruptible)

    return { ask }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)

  /** `ask` of the use case below, after every limit on an ask; its leaves open. */
  static readonly layerWithLimitsNoDeps = Layer.effect(
    this,
    Effect.gen(function* () {
      const inner = yield* AskMessageUseCase
      const limiter = yield* UserRunLimiter

      const ask = Effect.fnUntraced(function* (where: AskMessageWhere, text: string) {
        yield* limiter.ensureBelowLimits(where.userId)
        return yield* inner.ask(where, text)
      })

      // No spread of `inner`: an operation added later fails tsc here until it names its checks.
      return AskMessageUseCase.of({ ask })
    }),
  ).pipe(Layer.provide(this.layerNoDeps))

  /** The api's ask, its only closed layer: no host asks past a limit. */
  static readonly layerWithLimits = this.layerWithLimitsNoDeps.pipe(
    Layer.provide([
      UserRunLimiter.layer,
      ChatRepository.layer,
      MessageRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
    ]),
  )
}
