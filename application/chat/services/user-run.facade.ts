import { Context, Effect, Layer, type Types } from 'effect'

import type { Run, RunNotFoundError } from '#chat/domain/run.model'
import { RunService } from '#chat/services/run.service'

/** A Run by its id in its chat, of the user `userId` names, so none reads another's. */
export type UserRunWhere = Types.Simplify<Pick<Run, 'id' | 'chatId' | 'userId'>>

/** A user's Runs, as their owner sees them: another user's Run is not found. */
export class UserRunFacade extends Context.Service<
  UserRunFacade,
  {
    /** The Run of the user's chat `where` names, by its id. */
    readonly getOne: (where: UserRunWhere) => Effect.Effect<Run, RunNotFoundError>
  }
>()('@app-template/application/chat/services/UserRunFacade', {
  make: Effect.gen(function* () {
    const runs = yield* RunService

    // The Run's key, its chat and its owner alone: a whole `Run` would filter by each field.
    const getOne = Effect.fn('UserRunFacade.getOne')((where: UserRunWhere) =>
      runs.getOne({ id: where.id, chatId: where.chatId, userId: where.userId }),
    )

    return { getOne }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(RunService.layer))
}
