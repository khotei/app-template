import { BunRuntime, BunServices } from '@effect/platform-bun'
import { Effect } from 'effect'
import { Command } from 'effect/cli'

import { reset } from '#scripts/reset.command'
import { run } from '#scripts/run.command'

const scripts = Command.make('scripts').pipe(
  Command.withDescription('The project scripts, which the Makefile calls'),
  Command.withSubcommands([run, reset]),
)

Command.run(scripts, { version: '0.0.0' }).pipe(
  Effect.provide(BunServices.layer),
  BunRuntime.runMain,
)
