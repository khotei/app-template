import { BunRuntime, BunServices } from '@effect/platform-bun'
import { Effect, Layer } from 'effect'
import { Command } from 'effect/cli'

import { refreshLlmPrice } from '#scripts/llm-price/refresh-llm-price.command'
import { deployApp } from '#scripts/stage/deploy-app.command'
import { reset } from '#scripts/stage/reset.command'
import { StageService } from '#scripts/stage/stage.service'
import { startApp } from '#scripts/stage/start-app.command'
import { testE2e } from '#scripts/stage/test-e2e.command'
import { createWorktree } from '#scripts/worktree/create-worktree.command'
import { removeWorktree } from '#scripts/worktree/remove-worktree.command'
import { WorktreeService } from '#scripts/worktree/worktree.service'

const scripts = Command.make('scripts').pipe(
  Command.withDescription('The project scripts, which the Makefile calls'),
  Command.withSubcommands([
    startApp,
    deployApp,
    reset,
    testE2e,
    createWorktree,
    removeWorktree,
    refreshLlmPrice,
  ]),
)

/** The scripts' services over Bun's, which the CLI reads too. */
const ScriptsLayer = Layer.mergeAll(StageService.layer, WorktreeService.layer).pipe(
  Layer.provideMerge(BunServices.layer),
)

Command.run(scripts, { version: '0.0.0' }).pipe(Effect.provide(ScriptsLayer), BunRuntime.runMain)
