import { Effect, Layer } from 'effect'

import { DatabaseClient } from '@app-template/kernel/data'
import type { ByQueue } from '@app-template/packages/aws/queue'
import type { AppQueues } from '@app-template/queues'

import { AppQueueHandlers } from '#workers/queues/app-queues-handlers'

/**
 * The app's queues, each at its URL in `queueUrls` by the queue's name, fed by a receive loop to
 * their handlers (`AppQueueHandlers`), as the event sources feed their Lambdas, over the
 * database's client over the pool, leaving to the e2e stand the pool, the assistant and the SQS
 * client.
 */
export const layerWorkerTest = (queueUrls: ByQueue<typeof AppQueues.queues, string>) =>
  Layer.effectDiscard(
    Effect.all(
      AppQueueHandlers.map((handled) => handled.poll(queueUrls[handled.queue.queueName])),
      { concurrency: 'unbounded', discard: true },
    ).pipe(Effect.provide(DatabaseClient.layer), Effect.forkScoped),
  )
