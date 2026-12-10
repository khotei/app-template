import { Effect, Layer } from 'effect'

import { AppQueueConsumers } from '@app-template/application/queues/consumers'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { WorkerLeavesLayer, WorkerServicesLayer } from '#worker/worker.layer'

/**
 * The app's queue consumers fed by a receive loop on each of their queues, its URL in `queueUrls`
 * by the queue's name, as the event sources feed their Lambdas, over the worker's services and
 * leaves, leaving to the e2e stand the database's client, the assistant and the SQS client.
 */
export const layerWorkerTest = (queueUrls: Record<string, string>) =>
  Layer.effectDiscard(
    MessageQueue.poll(AppQueueConsumers, {
      queueUrls,
      layer: WorkerServicesLayer.pipe(Layer.provide(WorkerLeavesLayer)),
    }).pipe(Effect.orDie, Effect.forkScoped),
  )
