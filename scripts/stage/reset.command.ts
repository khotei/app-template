import { Effect } from 'effect'
import { Command } from 'effect/cli'

import { alchemyStacks, runAlchemy } from '#scripts/stage/alchemy'
import { resolveStage, stage } from '#scripts/stage/stage'

export const reset = Command.make('reset', { stage }, (flags) =>
  Effect.gen(function* () {
    const name = yield* resolveStage(flags.stage)
    yield* Effect.forEach(
      [alchemyStacks.app, alchemyStacks.e2e],
      (stack) => runAlchemy(['destroy', ...stack, '--yes'], name),
      { discard: true },
    )
  }),
).pipe(
  Command.withDescription(
    "Destroy the stage: its dev stack, then the e2e run's database; floci, every tree's, stays",
  ),
)
