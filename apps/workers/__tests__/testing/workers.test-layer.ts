import { Effect, Layer } from 'effect'

import type { ByQueue } from '@app-template/core-packages/aws/queue'
import { DatabaseClient } from '@app-template/kernel/data'
import { type AppQueues, AppQueueUrls } from '@app-template/queues'

import { WorkersApp } from '#workers/workers.layer'

/**
 * A helper: the app's queues, each at its URL in `queueUrls` by the queue's name, fed by a
 * receive loop to their handlers as the process's entry runs them (`WorkersApp.pollQueues`), over
 * the database's client over the pool, leaving to the e2e stand the pool, the assistant and the
 * SQS client.
 */
export const layerWorkersTest = (queueUrls: ByQueue<typeof AppQueues.queues.classes, string>) =>
  Layer.effectDiscard(
    WorkersApp.pollQueues.pipe(
      Effect.provide([AppQueueUrls.layerTest(queueUrls), DatabaseClient.layer]),
      Effect.forkScoped,
    ),
  )
