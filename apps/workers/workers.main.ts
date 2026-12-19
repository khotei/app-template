import { BunRuntime } from '@effect/platform-bun'
import { Effect } from 'effect'

import { AppEnv } from '@app-template/kernel/config'
import { MessageQueue } from '@app-template/packages/aws/queue'
import { AppQueues, AppQueueUrls } from '@app-template/queues'

import { WorkersApp } from '#workers/workers.layer'

/**
 * The workers as a process, every queue of `AppQueues` polled at once, as the stack declares a
 * Lambda for each (`LambdaWorker`). A program, not a layer: run in the main fiber, a failed poll
 * ends the process. `make app-start` runs it as a `Command.Dev`, `bun run dev` by hand: one file,
 * no branch.
 */
Effect.gen(function* () {
  yield* AppEnv.logSource
  return yield* Effect.forEach(
    AppQueues.map((handled) => handled),
    (handled) => WorkersApp.pollProcess(handled),
    { concurrency: 'unbounded', discard: true },
  ).pipe(
    Effect.provide([
      WorkersApp.layerProcess,
      AppQueueUrls.layerFromConfig,
      MessageQueue.layerClientFromConfig(AppEnv.awsClient),
    ]),
  )
}).pipe(Effect.scoped, BunRuntime.runMain)
