import * as AWS from '@alchemy.run/aws'
import { Effect, Layer, pipe, Record } from 'effect'

import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { WorkerApp, WorkerAssistant, WorkerHandlers } from '@app-template/worker'

import { HostProcess, logLifecycle, provideForProcess } from '#deployment/platform/host.resource'
import { PgClientFromBindings } from '#deployment/postgres/pg-client.layer'
import { Queues } from '#deployment/queue/queue.resource'
import {
  buildMessagesHandler,
  QueueEventSourceFromBindings,
} from '#deployment/queue/queue-consumer.layer'
import { layerTelemetry } from '#deployment/telemetry/telemetry.layer'

/** The worker's process: each queue's handler on the batches it receives, with no HTTP server. */
export class WorkerProcess extends HostProcess<WorkerProcess>()('worker') {}

export const WorkerRuntime = WorkerProcess.make(
  {},
  Effect.gen(function* () {
    yield* logLifecycle('worker')
    const handlers = yield* WorkerHandlers

    yield* pipe(
      Queues,
      Record.toEntries,
      Effect.forEach(
        ([name, queue]) =>
          AWS.SQS.consumeQueueMessages(queue, buildMessagesHandler(handlers[name])),
        { discard: true },
      ),
    )
  }).pipe(
    // Built over the leaves, so the context its handlers keep holds the telemetry and log level.
    provideForProcess(WorkerApp),
    provideForProcess(
      Layer.mergeAll(
        PgClientFromBindings,
        WorkerAssistant,
        QueueEventSourceFromBindings,
        MinimumLogLevelFromConfig,
        layerTelemetry('worker'),
      ),
    ),
  ),
)
