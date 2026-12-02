import { Effect } from 'effect'
import { Command, Flag } from 'effect/cli'

import { stage } from '#scripts/stage/stage'
import { StageService } from '#scripts/stage/stage.service'

const treeStage = stage.pipe(
  Flag.withDescription(
    "The tree's Alchemy stage, whose preview, <stage>-preview, runs on floci; prod and pr-<n> are make deploy's. Default: STAGE in the tree's .env",
  ),
)

export const preview = Command.make('preview', { stage: treeStage }, (flags) =>
  Effect.gen(function* () {
    const stages = yield* StageService

    const name = yield* stages.resolve(flags.stage)
    yield* stages.preview(name)
  }),
).pipe(
  Command.withDescription(
    "Deploy a tree's preview stage, a second stage of the same stack, into floci, the apps as Lambdas, and watch it",
  ),
)
