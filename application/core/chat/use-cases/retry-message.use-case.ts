import { Cause, Context, Effect, Layer, Struct, type Types } from 'effect'

import type {
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
} from '@app-template/application/usage/domain'
import { SchemaModel } from '@app-template/packages/schema'

import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunRetry } from '#chat/domain/run/run-retry'
import { QueuedRun, type Run, type RunNotRetryableError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { RunRepository } from '#chat/infra/data/run.repository'
import { MessageRetried } from '#chat/infra/queues/chat.events'
import { MessageRetriedQueue } from '#chat/infra/queues/chat.queues'
import { RunLimiter } from '#chat/services/run-limiter'

/** The chat whose failed newest Run the user retries, by its id, of the user `userId` names. */
export type RetryMessageWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** The user retries a chat whose newest Run failed. */
export class RetryMessageUseCase extends Context.Service<
  RetryMessageUseCase,
  {
    /**
     * Retries the failed newest Run of the chat `where` names: reads the chat, checks it, then the
     * limits on an ask, then stores a new queued Run of its user message, then sends the retry's
     * event, its refusal failing the new Run as the ask's does.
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
    const limiter = yield* RunLimiter
    const retries = yield* MessageRetriedQueue

    /**
     * Uninterruptible but for the limits' check, as the ask: an interrupt that arrives before the
     * limits' check returns, during the chat's read included, ends the retry there with nothing
     * stored and nothing sent; from the insert on, the retry runs to its end.
     */
    const retry = Effect.fn('RetryMessageUseCase.retry')(function* (where: RetryMessageWhere) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const createRun = SchemaModel.generateMinted(QueuedRun).pipe(
        Effect.flatMap((minted) => Effect.fromResult(RunRetry.createQueuedRun(chat, minted))),
      )

      /*
       * Made twice, as the ask's message: first for its refusal alone, which comes before a
       * limit's; then for the Run stored, dated after the limits' wait so it is the chat's newest.
       */
      yield* createRun
      yield* limiter.ensureWithinLimits(where.userId).pipe(Effect.interruptible)
      const queued = yield* createRun
      yield* runs.insert(queued)

      const event = new MessageRetried({
        ...Struct.pick(queued, ['chatId', 'userId']),
        messageId: queued.userMessageId,
      })
      /*
       * Unheard, the Run would stay queued: SQS's refusal fails it as stored, with its full text.
       * One a worker finished meanwhile, as SQS took the event after all, dies on the write's guard.
       */
      return yield* retries.send(event).pipe(
        Effect.as(queued),
        Effect.catchTag('QueueError', (error) =>
          runs.update(RunFactory.moveToFailed(queued, Cause.fail(error)), {
            status: [queued.status],
          }),
        ),
      )
    }, Effect.uninterruptible)

    return { retry }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([RunLimiter.layer, ChatRepository.layer, RunRepository.layer]),
  )
}
