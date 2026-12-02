import { Effect } from 'effect'
import { Command } from 'effect/cli'

import { runAlchemy } from '#scripts/stage/alchemy'
import { resolveStage, stage } from '#scripts/stage/stage'
import { StageCommand } from '#scripts/stage/stage-command'

export const reset = Command.make('reset', { stage }, (flags) =>
  Effect.gen(function* () {
    const name = yield* resolveStage(flags.stage)
    yield* Effect.forEach(StageCommand.reset, (args) => runAlchemy(args, name), { discard: true })
  }),
).pipe(
  Command.withDescription(
    "Destroy the stage: its dev stack, then the e2e run's database; floci, every tree's, stays",
  ),
)
