import { BunRuntime, BunServices } from '@effect/platform-bun'
import { Effect, Layer } from 'effect'
import { Command } from 'effect/cli'

import { deploy } from '#scripts/stage/deploy.command'
import { dev } from '#scripts/stage/dev.command'
import { preview } from '#scripts/stage/preview.command'
import { reset } from '#scripts/stage/reset.command'
import { StageService } from '#scripts/stage/stage.service'
import { testE2e } from '#scripts/stage/test-e2e.command'
import { createWorktree } from '#scripts/worktree/create-worktree.command'
import { removeWorktree } from '#scripts/worktree/remove-worktree.command'
import { WorktreeService } from '#scripts/worktree/worktree.service'

const scripts = Command.make('scripts').pipe(
  Command.withDescription('The project scripts, which the Makefile calls'),
  Command.withSubcommands([dev, preview, deploy, reset, testE2e, createWorktree, removeWorktree]),
)

/** The scripts' services over Bun's, which the CLI reads too. */
const ScriptsLayer = Layer.mergeAll(StageService.layer, WorktreeService.layer).pipe(
  Layer.provideMerge(BunServices.layer),
)

Command.run(scripts, { version: '0.0.0' }).pipe(Effect.provide(ScriptsLayer), BunRuntime.runMain)
