import { BunRuntime } from '@effect/platform-bun'
import { Effect } from 'effect'

import { AppEnv } from '@app-template/kernel/config'
import { MessageQueue } from '@app-template/packages/aws/queue'
import { AppQueueUrls } from '@app-template/queues'

import { AppQueueHandlers } from '#workers/queues/app-queues-handlers'
import { WorkersApp } from '#workers/workers.layer'

/**
 * The workers as a process: where their settings come from, logged, then every queue of
 * `AppQueueHandlers` polled at once, each by `WorkersApp.pollProcess`, as the stack declares a
 * Lambda for each (`LambdaWorker`), over `layerProcess` built once, the URLs the stack writes and
 * the SQS client, in a scope of the process's life. A program, not a layer: run in the main fiber,
 * a failed poll ends the process. `make app-start` runs it as a `Command.Dev`, `bun run dev` by
 * hand: one file, no branch.
 */
Effect.gen(function* () {
  yield* AppEnv.logSource
  return yield* Effect.all(
    AppQueueHandlers.map((handled) => WorkersApp.pollProcess(handled)),
    { concurrency: 'unbounded', discard: true },
  ).pipe(
    Effect.provide([
      WorkersApp.layerProcess,
      AppQueueUrls.layerFromConfig,
      MessageQueue.layerClient,
    ]),
  )
}).pipe(Effect.scoped, BunRuntime.runMain)
