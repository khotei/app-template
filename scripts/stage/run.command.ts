import { Effect } from 'effect'
import { Command, Flag } from 'effect/cli'

import { yes } from '#scripts/scripts-confirm'
import { runAlchemy } from '#scripts/stage/alchemy'
import { resolveStage, stage } from '#scripts/stage/stage'
import { StageCommand } from '#scripts/stage/stage-command'

const runStage = stage.pipe(
  Flag.withDescription(
    "The Alchemy stage: prod and pr-<n> deploy to AWS, any other runs dev on floci. Default: STAGE in the tree's .env",
  ),
)

const approveDeploy = yes.pipe(
  Flag.withDescription(
    "Approve a deploy's plan, and a missing or outdated state store's bootstrap or upgrade, without asking: CI passes it; dev ignores it. Default: Alchemy asks on a terminal and fails without one",
  ),
)

export const run = Command.make('run', { stage: runStage, yes: approveDeploy }, (flags) =>
  Effect.gen(function* () {
    const name = yield* resolveStage(flags.stage)
    yield* Effect.forEach(
      StageCommand.buildRun(name, flags.yes),
      (args) => runAlchemy(args, name),
      {
        discard: true,
      },
    )
  }),
).pipe(
  Command.withDescription(
    "Run the stage: deploy prod or a pull request's stage, else deploy and watch it on floci",
  ),
)
