import { Effect, Layer } from 'effect'

import { AppQueueMessages } from '@app-template/application/queues/messages'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { AppQueueHandlers } from '#worker/queues/queue-handlers'
import { WorkerLeavesLayer, WorkerServicesLayer } from '#worker/worker.layer'

/**
 * The app's queues, each at its URL in `queueUrls` by the queue's name, fed by a receive loop to
 * their groups' handlers (`AppQueueHandlers`), as the event sources feed their Lambdas, over the
 * worker's services and leaves, leaving to the e2e stand the database's client, the assistant and
 * the SQS client.
 */
export const layerWorkerTest = (queueUrls: Record<string, string>) =>
  Layer.effectDiscard(
    MessageQueue.poll(AppQueueMessages, queueUrls).pipe(
      Effect.provide(
        Layer.mergeAll(...AppQueueHandlers).pipe(
          Layer.provide(WorkerServicesLayer),
          Layer.provide(WorkerLeavesLayer),
        ),
      ),
      Effect.orDie,
      Effect.forkScoped,
    ),
  )
