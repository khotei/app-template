import { Effect, Layer, pipe, Record } from 'effect'

import { QueueReceiver, QueueUrl } from '@app-template/packages/aws/queue'

import { queueWorkers, WorkerApp } from '#worker/layer'

type Worker = (typeof queueWorkers)[keyof typeof queueWorkers]

/** Runs the worker on each batch of its queue at the URL its setting holds, while its scope lasts. */
const pollQueue = Effect.fnUntraced(function* (worker: Worker) {
  const url = yield* QueueUrl.buildConfig(worker.queue)
  yield* QueueReceiver.poll(url, (event) => worker.consume(event)).pipe(
    Effect.orDie,
    Effect.forkScoped,
  )
})

/**
 * Each queue's `QueueWorker` fed by a receive loop on its queue, as the event source feeds its
 * Lambda, over `WorkerApp`, leaving its leaves to the e2e stand: the database's client, the
 * assistant, the SQS client and each queue's URL.
 */
export const WorkerTest = Layer.effectDiscard(
  pipe(
    Record.values(queueWorkers),
    Effect.forEach((worker) => pollQueue(worker), { discard: true }),
  ),
).pipe(Layer.provide(WorkerApp))
