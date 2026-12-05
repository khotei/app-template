import { Effect, Layer } from 'effect'

import { WorkerApp } from '#worker/layer'
import { WorkerHandlers } from '#worker/worker.handler'

/**
 * Each queue's `QueueWorker` fed by a receive loop on its queue, as the event source feeds its
 * Lambda, while the layer's scope lasts, over `WorkerApp`, leaving its leaves to the e2e stand: the
 * database's client, the assistant, the SQS client and each queue's URL.
 */
export const WorkerTest = Layer.effectDiscard(
  WorkerHandlers.poll.pipe(Effect.orDie, Effect.forkScoped),
).pipe(Layer.provide(WorkerApp))
