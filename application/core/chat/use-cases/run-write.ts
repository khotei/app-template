import { Effect } from 'effect'

import type { RunMove } from '#chat/domain/run/run-factory'
import type { QueuedRun, Run } from '#chat/domain/run/run.model'
import type { RunRepository } from '#chat/infra/data/run.repository'

/** The writes of a Run's moves, each under the status the Run was read in. */
export class RunWrite {
  /**
   * Writes `to` over `from`, as read, by `to`'s own columns; a Run a rival moved meanwhile makes
   * the write die.
   */
  static readonly move = Effect.fn('RunWrite.move')(function* (
    runs: RunRepository['Service'],
    { from, to }: RunMove,
  ): Effect.fn.Return<RunMove['to']> {
    return yield* Effect.die(['todo', runs, from, to])
  })

  /**
   * Piped on the send of the event that announces `queued`, after its commit, so every delivery
   * finds it: unheard, the Run would stay queued, so SQS's refusal fails that Run alone, with its
   * full text; one a worker settled meanwhile, as SQS took the event after all, dies on the
   * write's guard.
   */
  static readonly failOnRefusal =
    (runs: RunRepository['Service'], queued: QueuedRun) =>
    <E>(sent: Effect.Effect<void, E>): Effect.Effect<Run> =>
      Effect.die(['todo', runs, queued, sent])
}
