import { BunRuntime, BunServices } from '@effect/platform-bun'
import { Effect } from 'effect'
import { Command } from 'effect/cli'

import { reset } from '#scripts/stage/reset.command'
import { run } from '#scripts/stage/run.command'
import { testE2e } from '#scripts/stage/test-e2e.command'
import { createWorktree } from '#scripts/worktree/create-worktree.command'
import { removeWorktree } from '#scripts/worktree/remove-worktree.command'

const scripts = Command.make('scripts').pipe(
  Command.withDescription('The project scripts, which the Makefile calls'),
  Command.withSubcommands([run, reset, testE2e, createWorktree, removeWorktree]),
)

Command.run(scripts, { version: '0.0.0' }).pipe(
  Effect.provide(BunServices.layer),
  BunRuntime.runMain,
)
