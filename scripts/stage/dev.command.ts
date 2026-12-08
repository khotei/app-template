import { Effect } from 'effect'
import { Command, Flag } from 'effect/cli'

import { stage } from '#scripts/stage/stage'
import { StageService } from '#scripts/stage/stage.service'

const treeStage = stage.pipe(
  Flag.withDescription(
    "A tree's Alchemy stage, on floci; prod and pr-<n> are make deploy's. Default: STAGE in the tree's .env",
  ),
)

export const dev = Command.make('dev', { stage: treeStage }, (flags) =>
  Effect.gen(function* () {
    const stages = yield* StageService

    const name = yield* stages.resolve(flags.stage)
    yield* stages.dev(name)
  }),
).pipe(
  Command.withDescription(
    "Deploy a tree's stage into floci, the apps as Lambdas in floci and the web as Vite's dev server, and watch it",
  ),
)
