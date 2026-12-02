import { Effect } from 'effect'
import { Command } from 'effect/cli'

import { ProgramService } from '#scripts/scripts-program.service'
import { runAlchemy } from '#scripts/stage/alchemy'
import { resolveStage, stage } from '#scripts/stage/stage'
import { StageCommand } from '#scripts/stage/stage-command'

/** The e2e run deploys its stack to the stage itself (its `globalSetup`), read from `STAGE`. */
export const testE2e = Command.make('test-e2e', { stage }, (flags) =>
  Effect.gen(function* () {
    const programs = yield* ProgramService

    const name = yield* resolveStage(flags.stage)
    yield* runAlchemy(StageCommand.repairE2e, name)
    yield* programs.run('bun', ['--bun', 'vitest', 'run', '--project', 'e2e'], {
      env: { STAGE: name },
    })
  }),
).pipe(Command.withDescription("Repair the stage's e2e stack, then run the e2e tests on it"))
