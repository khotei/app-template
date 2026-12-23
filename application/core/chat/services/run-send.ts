import { Cause, Context, Effect, Layer } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import { FailedRun, type QueuedRun, type Run } from '#chat/domain/run/run.model'
import { RunRepository } from '#chat/infra/data/run.repository'

/** The send of the event that announces a queued Run. */
export class RunSend extends Context.Service<
  RunSend,
  {
    /**
     * Piped on that send, after its commit, so every delivery finds the Run: unheard, the Run
     * would stay queued, so SQS's refusal fails that Run alone, with its full text, and answers
     * it as written; one a worker settled meanwhile, as SQS took the event after all, dies on the
     * write's guard.
     */
    readonly failOnRefusal: (
      queued: QueuedRun,
    ) => <E>(sent: Effect.Effect<void, E>) => Effect.Effect<Run>
  }
>()('@app-template/application/core/chat/services/RunSend', {
  make: Effect.gen(function* () {
    const runs = yield* RunRepository

    const failOnRefusal =
      (queued: QueuedRun) =>
      <E>(sent: Effect.Effect<void, E>): Effect.Effect<Run> =>
        sent.pipe(
          Effect.as<Run>(queued),
          Effect.catch((error) => {
            const failed = RunFactory.fail(queued, Cause.fail(error))
            return runs
              .update(failed, { id: queued.id, status: [queued.status] })
              .pipe(Effect.map(({ updatedAt }) => new FailedRun({ ...failed, updatedAt })))
          }),
        )

    return { failOnRefusal }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(RunRepository.layer))
}
