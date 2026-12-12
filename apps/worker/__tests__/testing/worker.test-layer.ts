import { Effect, Layer } from 'effect'

import type { AppQueues } from '@app-template/application/queues'
import type { ByQueue } from '@app-template/packages/aws/queue'

import { AppQueueHandlers } from '#worker/queues/app-queues-handlers'
import { WorkerLeavesLayer } from '#worker/worker.layer'

/**
 * The app's queues, each at its URL in `queueUrls` by the queue's name, fed by a receive loop to
 * their handlers (`AppQueueHandlers`), as the event sources feed their Lambdas, over the
 * worker's leaves in Postgres, leaving to the e2e stand the database's client, the assistant and
 * the SQS client.
 */
export const layerWorkerTest = (queueUrls: ByQueue<typeof AppQueues.queues, string>) =>
  Layer.effectDiscard(
    AppQueueHandlers.poll(queueUrls).pipe(Effect.provide(WorkerLeavesLayer), Effect.forkScoped),
  )
