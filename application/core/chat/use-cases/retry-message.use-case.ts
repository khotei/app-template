import { Context, Effect, Layer, Struct, type Types } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import { DbTransaction } from '@app-template/packages/db'

import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import { RunRetry } from '#chat/domain/run/run-retry'
import type { Run, RunNotRetryableError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { MessageRetried } from '#chat/infra/queues/chat.events'
import { MessageRetriedQueue } from '#chat/infra/queues/chat.queues'
import { RunLimiter } from '#chat/services/run-limiter'
import { RunSend } from '#chat/services/run-send'

/** The chat whose failed newest Run the user retries, by its id, of the user `userId` names. */
export type RetryMessageWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** The user retries a chat whose newest Run failed. */
export class RetryMessageUseCase extends Context.Service<
  RetryMessageUseCase,
  {
    /**
     * Retries the failed newest Run of the chat `where` names: stores a new queued Run of its
     * user message in one transaction, the chat read inside it, then sends the retry's event, its
     * refusal failing the new Run as the ask's does.
     */
    readonly retry: (
      where: RetryMessageWhere,
    ) => Effect.Effect<
      Run,
      | ChatNotFoundError
      | LlmUsageGlobalBudgetReachedError
      | LlmUsageLimitReachedError
      | RunLimitReachedError
      | RunNotRetryableError
    >
  }
>()('@app-template/application/core/chat/use-cases/RetryMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const runs = yield* RunRepository
    const runSend = yield* RunSend
    const transaction = yield* DbTransaction
    const retries = yield* MessageRetriedQueue

    const retry = Effect.fn('RetryMessageUseCase.retry')(function* (where: RetryMessageWhere) {
      const queued = yield* Effect.gen(function* () {
        const chat = yield* chats.getOne(where)
        const fields = yield* Effect.fromResult(RunRetry.decide(chat))

        return yield* runs.insert(fields)
      }).pipe(transaction.run)

      const event = new MessageRetried({
        ...Struct.pick(queued, ['chatId', 'userId']),
        messageId: queued.userMessageId,
      })
      return yield* retries.send(event).pipe(runSend.failOnRefusal(queued))
    }, Effect.uninterruptible)

    return { retry }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)

  /** `retry` of the use case below, after every limit on an ask; its leaves open. */
  static readonly layerWithLimitsNoDeps = Layer.effect(
    this,
    Effect.gen(function* () {
      const inner = yield* RetryMessageUseCase
      const limiter = yield* RunLimiter

      const retry = Effect.fnUntraced(function* (where: RetryMessageWhere) {
        yield* limiter.ensureWithinLimits(where.userId)
        return yield* inner.retry(where)
      })

      // No spread of `inner`: an operation added later fails tsc here until it names its checks.
      return RetryMessageUseCase.of({ retry })
    }),
  ).pipe(Layer.provide(this.layerNoDeps))

  /** The api's retry, its only closed layer: no host retries past a limit. */
  static readonly layerWithLimits = this.layerWithLimitsNoDeps.pipe(
    Layer.provide([
      RunLimiter.layer,
      RunSend.layer,
      ChatRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
    ]),
  )
}
