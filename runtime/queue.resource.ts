import * as AWS from '@alchemy.run/aws'
import { Array as Arr, type Context, Duration, Effect, Layer, pipe, Record } from 'effect'

import { ChatQueues } from '@app-template/application/chat'
import { type QueueName, ResourceName, resources } from '@app-template/kernel/aws'
import type { Resources } from '@app-template/packages/aws'
import { QueueError, QueueSender, type QueueSenderKey } from '@app-template/packages/aws/queue'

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

/** `key`'s service over an `SQS.SendMessage` binding to its queue, which grants the process the send. */
const layerFromBinding = <Key extends QueueSenderKey<QueueName>>(
  key: Key & Context.Key<unknown, QueueSender<never>>,
): Layer.Layer<Context.Service.Identifier<Key>, never, AWS.SQS.SendMessage | AWS.Providers> =>
  Layer.effect(
    key,
    Effect.gen(function* () {
      const queue = yield* Queues[key.queue.name]
      const sendMessage = yield* AWS.SQS.SendMessage(queue)

      return QueueSender.make(key.queue, (request) =>
        sendMessage(request).pipe(Effect.mapError((cause) => new QueueError({ cause }))),
      )
    }),
  )

/** Each of the chat's queue senders over its binding. */
export const ChatQueuesFromBindings = Layer.mergeAll(...Arr.map(ChatQueues, layerFromBinding)).pipe(
  Layer.provide(AWS.SQS.SendMessageHttp),
)
