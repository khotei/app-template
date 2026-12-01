import * as AWS from '@alchemy.run/aws'
import { Effect, flow, Layer, pipe, Record } from 'effect'

import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { queueWorkers, WorkerApp, WorkerAssistant, type WorkerServices } from '@app-template/worker'

import { HostProcess, logLifecycle, provideForProcess } from '#deployment/platform/host.resource'
import { PgClientFromBindings } from '#deployment/postgres/pg-client.layer'
import { Queues } from '#deployment/queue/queue.resource'
import { QueueEventSourceFromBindings } from '#deployment/queue/queue-consumer.layer'

/** The worker's process: each queue's `QueueWorker` on the batches it receives, with no HTTP server. */
export class WorkerProcess extends HostProcess<WorkerProcess>()('worker') {}

export const WorkerRuntime = WorkerProcess.make(
  {},
  Effect.gen(function* () {
    yield* logLifecycle('worker')
    // Alchemy's loop drops a handler's services from its type, so each consume gets them here.
    const services = yield* Effect.context<Layer.Success<typeof WorkerServices>>()

    yield* pipe(
      Record.values(queueWorkers),
      Effect.forEach(
        (worker) =>
          AWS.SQS.consumeQueueMessages(
            Queues[worker.queue],
            flow(worker.consume, Effect.provideContext(services)),
          ),
        { discard: true },
      ),
    )
  }).pipe(
    // Built over the leaves, so the context its handlers keep holds the log level.
    provideForProcess(WorkerApp),
    provideForProcess(
      Layer.mergeAll(
        PgClientFromBindings,
        WorkerAssistant,
        QueueEventSourceFromBindings,
        MinimumLogLevelFromConfig,
      ),
    ),
  ),
)
