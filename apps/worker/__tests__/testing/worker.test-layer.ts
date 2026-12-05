import { Effect, Layer } from 'effect'

import { QueueReceiver } from '@app-template/packages/aws/queue'

import { chatEventWorker, WorkerApp } from '#worker/layer'

/**
 * The chat's events' `QueueWorker` fed by a receive loop on its queue, as the event source feeds
 * its Lambda, over `WorkerApp`, leaving its leaves to the e2e stand: the database's client, the
 * assistant, the SQS client and the queue's URL.
 */
export const WorkerTest = Layer.effectDiscard(
  Effect.gen(function* () {
    const poll = yield* QueueReceiver.pollQueueOf(chatEventWorker)
    yield* poll.pipe(Effect.orDie, Effect.forkScoped)
  }),
).pipe(Layer.provide(WorkerApp))
