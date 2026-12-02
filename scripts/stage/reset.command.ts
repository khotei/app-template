import { Effect } from 'effect'
import { Command } from 'effect/cli'

import { stage } from '#scripts/stage/stage'
import { StageService } from '#scripts/stage/stage.service'

export const reset = Command.make('reset', { stage }, (flags) =>
  Effect.gen(function* () {
    const stages = yield* StageService

    const name = yield* stages.resolve(flags.stage)
    yield* stages.reset(name)
  }),
).pipe(
  Command.withDescription(
    "Destroy the tree's stage, its dev stack then the e2e run's database, then its preview stage; floci, every tree's, stays",
  ),
)
