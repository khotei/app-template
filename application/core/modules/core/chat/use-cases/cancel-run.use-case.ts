import { Context, Effect, Layer, type Types } from 'effect'

import type {
  CancelledRun,
  Run,
  RunFinishedError,
  RunNotFoundError,
} from '@app-template/domain/chat'

import { RunMover } from '#chat/services/run-mover'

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
>()('@app-template/application/core/modules/core/chat/use-cases/CancelRunUseCase', {
  make: Effect.gen(function* () {
    const mover = yield* RunMover

    const cancel = Effect.fn('CancelRunUseCase.cancel')((where: CancelRunWhere) =>
      mover.cancel({ chatId: where.chatId, id: where.id, userId: where.userId }),
    )

    return { cancel }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(RunMover.layer))
}
