import { BunRuntime } from '@effect/platform-bun'
import { Effect } from 'effect'

import { WorkerApp } from '#worker/worker.layer'

/**
 * The worker as a process: `WorkerApp.pollProcess` in a scope of the process's life. `make
 * app-start` runs it as a `Command.Dev`, `bun run dev` by hand: one file, no branch.
 */
WorkerApp.pollProcess.pipe(Effect.scoped, BunRuntime.runMain)
