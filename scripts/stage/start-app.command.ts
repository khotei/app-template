import { Effect } from 'effect'
import { Command, Flag } from 'effect/cli'

import { AlchemyStage, AppMode, defaultAppMode } from '@app-template/kernel/config'

import { stage } from '#scripts/stage/stage'
import { StageService } from '#scripts/stage/stage.service'

const treeStage = stage.pipe(
  Flag.withDescription(
    `A tree's Alchemy stage, on floci; prod and pr-<n> are make app-deploy's. Default: ${AlchemyStage.key.STAGE} in the tree's .env`,
  ),
)

const mode = Flag.Literals('mode', AppMode.literals).pipe(
  Flag.withDescription(
    `How the stage runs the apps: dev, the api and the worker as processes the stack starts; local, the resources alone, the apps started by hand; stack, the api and the worker as Lambdas in floci. Default: ${defaultAppMode}`,
  ),
  Flag.withDefault(defaultAppMode),
)

export const startApp = Command.make('start-app', { mode, stage: treeStage }, (flags) =>
  Effect.gen(function* () {
    const stages = yield* StageService

    const name = yield* stages.resolve(flags.stage)
    yield* stages.start(name, flags.mode)
  }),
).pipe(
  Command.withDescription(
    "Deploy a tree's stage into floci, the apps run as --mode says and the web as Vite's dev server, and watch it",
  ),
)
