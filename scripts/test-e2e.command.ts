import { Effect } from 'effect'
import { Command } from 'effect/cli'

import { alchemyStacks, runAlchemy } from '#scripts/scripts-alchemy'
import { runInForeground } from '#scripts/scripts-foreground'
import { resolveStage, stage } from '#scripts/scripts-stage'

/**
 * The e2e run deploys its stack to the stage itself (its `globalSetup`), which reads the stage
 * from `STAGE`; the repair first recreates what a floci restart lost, until a release carries
 * Alchemy's PR 2822.
 */
export const testE2e = Command.make('test-e2e', { stage }, (flags) =>
  Effect.gen(function* () {
    const name = yield* resolveStage(flags.stage)

    yield* runAlchemy(['drift', '--repair', ...alchemyStacks.e2e], name)
    yield* runInForeground('bun', ['--bun', 'vitest', 'run', '--project', 'e2e'], {
      env: { STAGE: name },
    })
  }),
).pipe(Command.withDescription("Repair the stage's e2e stack, then run the e2e tests on it"))
