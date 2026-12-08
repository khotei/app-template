import { Effect, Layer } from 'effect'

import { QueueReceiver } from '@app-template/packages/aws/queue'

import { chatEventConsumer, WorkerServices } from '#worker/worker.layer'

/**
 * The chat's events' `QueueConsumer` fed by a receive loop on its queue at `queueUrl`, as the event
 * source feeds its Lambda, over `WorkerServices`, leaving its leaves to the e2e stand: the
 * database's client, the assistant and the SQS client.
 */
export const layerWorkerTest = (queueUrl: string) =>
  Layer.effectDiscard(
    QueueReceiver.poll(queueUrl, (event) => chatEventConsumer.consume(event)).pipe(
      Effect.orDie,
      Effect.forkScoped,
    ),
  ).pipe(Layer.provide(WorkerServices))
