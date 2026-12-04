import * as AWS from '@alchemy.run/aws'
import { Array as Arr, Duration, Effect, Layer, pipe, Record } from 'effect'

import { type QueueName, ResourceName, resources } from '@app-template/kernel/aws'
import type { Resources } from '@app-template/packages/aws'

/**
 * A queue of the inventory with its dead-letter queue, which takes a message once it was
 * delivered `maxReceiveCount` times unacknowledged.
 */
const Queue = ({ name, maxReceiveCount, visibilityTimeoutSeconds }: Resources['queues'][string]) =>
  Effect.gen(function* () {
    const deadLetter = yield* AWS.SQS.Queue(ResourceName.buildDeadLetter(name), {})
    return yield* AWS.SQS.Queue(name, {
      visibilityTimeout: Duration.seconds(visibilityTimeoutSeconds),
      redrivePolicy: { deadLetterTargetArn: deadLetter.queueArn, maxReceiveCount },
    })
  })

/** Every queue of the inventory, by its name. */
export const Queues: Record<QueueName, ReturnType<typeof Queue>> = pipe(
  Object.values(resources.queues),
  Arr.map((queue) => [queue.name, Queue(queue)] as const),
  Record.fromEntries,
)

/**
 * `eventQueue`'s service over Alchemy's `SendMessage` binding to its queue of the inventory, for a
 * Lambda's init: the binding grants the Lambda the send to that queue alone and puts the queue's
 * URL in its environment, which the send reads where the Lambda runs.
 */
export const layerEventQueueFromBinding = <Self>(eventQueue: {
  readonly queue: { readonly name: QueueName }
  readonly layerOver: (
    sendBody: (MessageBody: string) => Effect.Effect<unknown, unknown>,
  ) => Layer.Layer<Self>
}) =>
  Effect.gen(function* () {
    const queue = yield* Queues[eventQueue.queue.name]
    const sendMessage = yield* AWS.SQS.SendMessage(queue)
    return eventQueue.layerOver((MessageBody) => sendMessage({ MessageBody }))
  }).pipe(Layer.unwrap, Layer.provide(AWS.SQS.SendMessageHttp))
