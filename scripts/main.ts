import { BunRuntime, BunServices } from '@effect/platform-bun'
import { Effect } from 'effect'
import { Command } from 'effect/cli'

import { createWorktree } from '#scripts/create-worktree.command'
import { removeWorktree } from '#scripts/remove-worktree.command'
import { reset } from '#scripts/reset.command'
import { run } from '#scripts/run.command'
import { testE2e } from '#scripts/test-e2e.command'

const scripts = Command.make('scripts').pipe(
  Command.withDescription('The project scripts, which the Makefile calls'),
  Command.withSubcommands([run, reset, testE2e, createWorktree, removeWorktree]),
)

Command.run(scripts, { version: '0.0.0' }).pipe(
  Effect.provide(BunServices.layer),
  BunRuntime.runMain,
)
