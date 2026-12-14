import { Context, Effect, Layer, type Types } from 'effect'

import type { Run, RunNotFoundError } from '#chat/domain/run.model'
import { RunService } from '#chat/services/run.service'

/** A user's Runs, as their owner sees them: another user's Run is not found. */
export class UserRunService extends Context.Service<
  UserRunService,
  {
    /** The Run of the user's chat `where` names, by its id. */
    readonly getOne: (
      where: Types.Simplify<Pick<Run, 'id' | 'chatId' | 'userId'>>,
    ) => Effect.Effect<Run, RunNotFoundError>
  }
>()('@app-template/application/chat/services/UserRunService', {
  make: Effect.gen(function* () {
    const runs = yield* RunService

    return { getOne: runs.getOne }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(RunService.layer))
}
