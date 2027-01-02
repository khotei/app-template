import { Effect, Option } from 'effect'

import type { Chat } from '#chat/chat/chat.model'
import type { MessageId } from '#chat/message/message.util'
import { RunFactory } from '#chat/run/run-factory'
import { RunPolicy } from '#chat/run/run-policy'
import {
  type CancelledRun,
  type CompletedRun,
  type QueuedRun,
  type Run,
  RunFinishedError,
  RunNotRetryableError,
  type RunUsage,
} from '#chat/run/run.model'

/** What may come next of a Run, each act refused where its Run's status does not allow it. */
export class RunTransition {
  /**
   * The next Run of the message the newest Run failed to answer; `RunNotRetryableError` where
   * the chat has no Run or its newest is not retryable.
   */
  static readonly retryRun = (
    chat: Pick<Chat, 'run'>,
  ): Effect.Effect<QueuedRun, RunNotRetryableError> =>
    Option.isSome(chat.run) && RunPolicy.isRetryable(chat.run.value)
      ? RunFactory.buildRetryRun(chat.run.value)
      : Effect.fail(new RunNotRetryableError())

  /**
   * The started `run` completed with `reply`; any other is refused, `RunFinishedError`, as a
   * started Run is left only by a move that ends it.
   */
  static readonly completeRun = (
    run: Run,
    reply: { readonly assistantMessageId: MessageId; readonly usage: RunUsage },
  ): Effect.Effect<CompletedRun, RunFinishedError> =>
    RunPolicy.isStarted(run)
      ? Effect.succeed(RunFactory.moveToCompleted(run, reply))
      : Effect.fail(new RunFinishedError({ id: run.id, status: run.status }))

  /** The active `run` cancelled; one that has ended is refused, `RunFinishedError`. */
  static readonly cancelRun = (run: Run): Effect.Effect<CancelledRun, RunFinishedError> =>
    RunPolicy.isActive(run)
      ? Effect.succeed(RunFactory.moveToCancelled(run))
      : Effect.fail(new RunFinishedError({ id: run.id, status: run.status }))
}
