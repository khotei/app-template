import { Cause, Context, DateTime, Effect, Layer, Option, Struct, type Types } from 'effect'

import { DbTransaction } from '@app-template/packages/db'

import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { AskLimitError } from '#chat/domain/run-limit/run-limit.model'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunRetry } from '#chat/domain/run/run-retry'
import { RunState } from '#chat/domain/run/run-state'
import type { FailedRun, QueuedRun, Run, RunNotRetryableError } from '#chat/domain/run/run.model'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { RunRepository, type RunUpdate } from '#chat/infra/data/run.repository'
import { MessageRetried } from '#chat/infra/queues/chat.events'
import { MessageRetriedQueue } from '#chat/infra/queues/chat.queues'
import { RunLimiter } from '#chat/services/run-limiter'

/** The chat whose newest Run the user retries, by its id, of the user `userId` names. */
export type RetryMessageWhere = Types.Simplify<Pick<Chat, 'id' | 'userId'>>

/** The user retries a chat whose newest Run failed or is overdue. */
export class RetryMessageUseCase extends Context.Service<
  RetryMessageUseCase,
  {
    /**
     * Retries the newest Run of the chat `where` names, failed or overdue: reads the chat, checks
     * it, then the limits on an ask, then stores a new queued Run of its user message, an overdue
     * one stored failed in the same transaction, then sends the retry's event, its refusal failing
     * the new Run as the ask's does.
     */
    readonly retry: (
      where: RetryMessageWhere,
    ) => Effect.Effect<Run, AskLimitError | ChatNotFoundError | RunNotRetryableError>
  }
>()('@app-template/application/core/chat/use-cases/RetryMessageUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const runs = yield* RunRepository
    const limiter = yield* RunLimiter
    const transaction = yield* DbTransaction
    const retriedMessages = yield* MessageRetriedQueue

    /** Stores the overdue Run failed, then `next`, as a chat holds one active Run. */
    const replaceRun = Effect.fn('RetryMessageUseCase.replaceRun')(function* (
      overdue: RunUpdate<FailedRun>,
      next: QueuedRun,
    ) {
      yield* runs.update(overdue.run, overdue.where)
      return yield* runs.insert(next)
    }, transaction.run)

    /** Uninterruptible whole, as the ask. */
    const retry = Effect.fn('RetryMessageUseCase.retry')(function* (where: RetryMessageWhere) {
      const chat = yield* chats.getOne({ id: where.id, userId: where.userId })
      const now = yield* DateTime.now
      const next = yield* RunRetry.buildQueuedRun(chat, now)
      yield* limiter.ensureWithinLimits(where.userId)
      const overdue = Option.flatMap(chat.run, (read) =>
        Option.map(RunState.failIfOverdue(read, now), (run) => ({
          run,
          where: { status: [read.status] },
        })),
      )
      const queued = yield* Option.match(overdue, {
        onNone: () => runs.insert(next),
        onSome: (ended) => replaceRun(ended, next),
      })

      const event = new MessageRetried({
        ...Struct.pick(queued, ['chatId', 'userId']),
        messageId: queued.userMessageId,
        runId: queued.id,
      })
      /*
       * Unheard, the Run would stay queued: SQS's refusal fails it as stored, with its full text.
       * One a worker finished meanwhile, as SQS took the event after all, dies on the write's guard.
       */
      return yield* retriedMessages.send(event).pipe(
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
    Layer.provide([
      RunLimiter.layer,
      ChatRepository.layer,
      RunRepository.layer,
      DbTransaction.layer,
    ]),
  )
}
