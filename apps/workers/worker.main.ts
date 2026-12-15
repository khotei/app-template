import { BunRuntime } from '@effect/platform-bun'
import { Effect } from 'effect'

import { AppEnv } from '@app-template/kernel/config'

import { WorkerApp } from '#workers/worker.layer'

/**
 * The worker as a process: where its settings come from, logged, then `WorkerApp.pollProcess` in a
 * scope of the process's life. `make app-start` runs it as a `Command.Dev`, `bun run dev` by hand:
 * one file, no branch.
 */
Effect.gen(function* () {
  yield* AppEnv.logSource
  return yield* WorkerApp.pollProcess
}).pipe(Effect.scoped, BunRuntime.runMain)
