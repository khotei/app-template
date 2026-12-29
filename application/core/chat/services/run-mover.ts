import { Cause, Context, Effect, Layer, Option } from 'effect'

import { RunCancellation } from '#chat/domain/run/run-cancellation'
import { RunFactory } from '#chat/domain/run/run-factory'
import { RunPolicy } from '#chat/domain/run/run-policy'
import {
  type ActiveRun,
  type CancelledRun,
  type CompletedRun,
  type Run,
  RunFinishedError,
  type RunNotFoundError,
  RunStartedError,
  type StartedRun,
} from '#chat/domain/run/run.model'
import { RunRepository, type RunWhere } from '#chat/infra/data/run.repository'

/**
 * Moves a stored Run from one status to the next, each write under the status the Run leaves, so it
 * dies where another writer moved the Run first.
 */
export class RunMover extends Context.Service<
  RunMover,
  {
    /**
     * The queued `run` started. One found started is failed with `RunStartedError`, as no one can
     * tell a dead worker's Run from a live one's; where it ended just before that, it keeps its
     * end. One that has ended is refused, `RunFinishedError`, unwritten.
     */
    readonly start: (run: Run) => Effect.Effect<StartedRun, RunFinishedError | RunStartedError>
    /** Stores a started Run `completed`, the message it names stored before it. */
    readonly complete: (completed: CompletedRun) => Effect.Effect<CompletedRun>
    /** The active Run `where` names cancelled; one that has ended is refused, `RunFinishedError`. */
    readonly cancel: (
      where: RunWhere,
    ) => Effect.Effect<CancelledRun, RunFinishedError | RunNotFoundError>
    /**
     * Fails `run` with the full text of `cause`, and returns the Run as stored: one that has ended
     * meanwhile keeps its end, and one that is gone is returned as given, both unwritten.
     */
    readonly fail: (run: ActiveRun, cause: Cause.Cause<unknown>) => Effect.Effect<Run>
  }
>()('@app-template/application/core/chat/services/RunMover', {
  make: Effect.gen(function* () {
    const runs = yield* RunRepository

    const fail = Effect.fn('RunMover.fail')(function* (
      run: ActiveRun,
      cause: Cause.Cause<unknown>,
    ): Effect.fn.Return<Run> {
      const stored = yield* runs
        .getOne({ chatId: run.chatId, id: run.id, userId: run.userId })
        .pipe(Effect.option)
      if (Option.isNone(stored)) return run
      if (!RunPolicy.isActive(stored.value)) return stored.value

      return yield* runs.update(RunFactory.moveToFailed(run, cause), { status: [run.status] })
    })

    const start = Effect.fn('RunMover.start')(function* (run: Run) {
      if (RunPolicy.isStarted(run)) {
        const error = new RunStartedError({ id: run.id })
        yield* fail(run, Cause.fail(error))
        return yield* error
      }
      if (!RunPolicy.isQueued(run)) return yield* new RunFinishedError({ id: run.id })

      return yield* runs.update(RunFactory.moveToStarted(run), { status: [run.status] })
    })

    const complete = Effect.fn('RunMover.complete')((completed: CompletedRun) =>
      runs.update(completed, { status: ['started'] }),
    )

    const cancel = Effect.fn('RunMover.cancel')(function* (where: RunWhere) {
      const run = yield* runs.getOne(where)
      const cancelled = yield* RunCancellation.cancelRun(run)
      return yield* runs.update(cancelled, { status: [run.status] })
    })

    return { cancel, complete, fail, start }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(RunRepository.layer))
}
