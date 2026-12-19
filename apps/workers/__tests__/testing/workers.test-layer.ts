import { Effect, Layer } from 'effect'

import { DatabaseClient } from '@app-template/kernel/data'
import type { ByQueue } from '@app-template/packages/aws/queue'
import { AppQueues, AppQueueUrls } from '@app-template/queues'

import { WorkersApp } from '#workers/workers.layer'

/**
 * A helper: the app's queues, each at its URL in `queueUrls` by the queue's name, fed by a
 * receive loop to their handlers (`WorkersApp.pollProcess` of each of `AppQueues`), as the
 * process's entry runs them, over the database's client over the pool, leaving to the e2e stand
 * the pool, the assistant and the SQS client.
 */
export const layerWorkersTest = (queueUrls: ByQueue<typeof AppQueues.queues.classes, string>) =>
  Layer.effectDiscard(
    Effect.forEach(
      AppQueues.map((handled) => handled),
      (handled) => WorkersApp.pollProcess(handled),
      { concurrency: 'unbounded', discard: true },
    ).pipe(
      Effect.provide([AppQueueUrls.layerTest(queueUrls), DatabaseClient.layer]),
      Effect.forkScoped,
    ),
  )
