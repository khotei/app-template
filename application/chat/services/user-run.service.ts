import { Context, Effect, Layer } from 'effect'

import type { Run, RunNotFoundError } from '#chat/domain/run.model'
import { RunService, type RunWhere } from '#chat/services/run.service'

/** A user's Runs, as their owner sees them: another user's Run is not found. */
export class UserRunService extends Context.Service<
  UserRunService,
  {
    /** The Run of the user's chat `where` names, by its id. */
    readonly getOne: (
      where: Extract<RunWhere, Pick<Run, 'id'>>,
    ) => Effect.Effect<Run, RunNotFoundError>
  }
>()('@app-template/application/chat/services/UserRunService', {
  make: Effect.gen(function* () {
    const runs = yield* RunService

    // The Run's key, its chat and its owner alone: a whole `Run` would filter by each field.
    const getOne = Effect.fn('UserRunService.getOne')((where: Extract<RunWhere, Pick<Run, 'id'>>) =>
      runs.getOne({ id: where.id, chatId: where.chatId, userId: where.userId }),
    )

    return { getOne }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(RunService.layer))
}
