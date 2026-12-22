import { Cause, Effect } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import type { QueuedRun, Run } from '#chat/domain/run/run.model'
import type { RunRepository } from '#chat/infra/data/run.repository'

/** The send of the event that announces a queued Run. */
export class RunSend {
  /**
   * Piped on that send, after its commit, so every delivery finds the Run: unheard, the Run would
   * stay queued, so SQS's refusal fails that Run alone, with its full text, and answers it as
   * written; one a worker settled meanwhile, as SQS took the event after all, dies on the write's
   * guard.
   */
  static readonly failOnRefusal =
    (runs: RunRepository['Service'], queued: QueuedRun) =>
    <E>(sent: Effect.Effect<void, E>): Effect.Effect<Run> =>
      sent.pipe(
        Effect.as<Run>(queued),
        Effect.catch((error) =>
          runs.move({ from: queued, to: RunFactory.fail(queued, Cause.fail(error)) }),
        ),
      )
}
