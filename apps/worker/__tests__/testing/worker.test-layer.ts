import { SQSService } from '@effect-aws/client-sqs'
import { Effect, Layer, pipe, Record } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { awsConfig } from '@app-template/kernel/config'
import { QueueReceiver } from '@app-template/packages/aws/queue'

import { queueWorkers, WorkerApp } from '#worker/layer'

type Worker = (typeof queueWorkers)[keyof typeof queueWorkers]

/** Runs the worker on each batch of its queue in the stage, for as long as its scope lasts. */
const pollQueue = Effect.fnUntraced(function* (worker: Worker) {
  const sqs = yield* SQSService
  const { stage } = yield* awsConfig

  const { QueueUrl } = yield* sqs.getQueueUrl({
    QueueName: ResourceName.build(stage, worker.queue),
  })
  const url = yield* Effect.fromNullishOr(QueueUrl)
  yield* QueueReceiver.poll(url, worker.consume).pipe(Effect.orDie, Effect.forkScoped)
})

/**
 * Each queue's `QueueWorker` fed by a receive loop on its queue of the configured stage, as the
 * event source feeds its Lambda, over `WorkerApp`, leaving its leaves to the e2e stand: the
 * database's client, the assistant and the SQS client.
 */
export const WorkerTest = Layer.effectDiscard(
  pipe(Record.values(queueWorkers), Effect.forEach(pollQueue, { discard: true })),
).pipe(Layer.provide(WorkerApp))
