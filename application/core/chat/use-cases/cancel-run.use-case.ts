import { Context, Effect, Layer, type Types } from 'effect'

import { RunCancellation } from '#chat/domain/run/run-cancellation'
import type {
  CancelledRun,
  Run,
  RunFinishedError,
  RunNotFoundError,
} from '#chat/domain/run/run.model'
import { RunRepository } from '#chat/infra/data/run.repository'

/** The Run the user cancels, by its `id`, in the chat `chatId` names, of the user `userId` names. */
export type CancelRunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

/** The user cancels the answer they no longer wait for. */
export class CancelRunUseCase extends Context.Service<
  CancelRunUseCase,
  {
    /**
     * Stores the active Run `where` names cancelled, which frees its chat and the user's count of
     * active Runs. A worker that answers it finds so within about 2 seconds and ends its call to
     * the model: what came is billed, and no reply is stored.
     */
    readonly cancel: (
      where: CancelRunWhere,
    ) => Effect.Effect<CancelledRun, RunFinishedError | RunNotFoundError>
  }
>()('@app-template/application/core/chat/use-cases/CancelRunUseCase', {
  make: Effect.gen(function* () {
    const runs = yield* RunRepository

    const cancel = Effect.fn('CancelRunUseCase.cancel')(function* (where: CancelRunWhere) {
      const run = yield* runs.getOne({ chatId: where.chatId, id: where.id, userId: where.userId })
      const cancelled = yield* RunCancellation.cancelRun(run)
      return yield* runs.update(cancelled, { status: [run.status] })
    })

    return { cancel }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(RunRepository.layer))
}
