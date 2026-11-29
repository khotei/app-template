import * as AWS from '@alchemy.run/aws'
import { Effect, Layer, pipe, Record } from 'effect'

import { MinimumLogLevelFromConfig } from '@app-template/kernel/config'
import { Db, PostgresRepositories } from '@app-template/kernel/data'
import { Transaction } from '@app-template/packages/db'
import { WorkerAssistant, WorkerHandlers } from '@app-template/worker'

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
    provideForProcess(
      Layer.mergeAll(PostgresRepositories, Transaction.layer, WorkerAssistant).pipe(
        Layer.provideMerge(Db.layer),
        Layer.provideMerge(PgClientFromBindings),
        Layer.provideMerge(
          Layer.mergeAll(
            QueueEventSourceFromBindings,
            MinimumLogLevelFromConfig,
            layerTelemetry('worker'),
          ),
        ),
      ),
    ),
  ),
)
