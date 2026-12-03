import * as AWS from '@alchemy.run/aws'
import { Array as Arr, type Context, Effect, Layer } from 'effect'

import { ChatQueues } from '@app-template/application/chat'
import type { QueueName } from '@app-template/kernel/aws'
import { QueueError, QueueSender, type QueueSenderKey } from '@app-template/packages/aws/queue'

import { Queues } from '#runtime/resources/queue.resource'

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

/**
 * Each of the chat's queue senders over its binding. It sits apart from `Queues`, which the stack
 * loads under `make dev` too: `ChatQueues` loads the chat module, and `alchemy dev` plans the stack
 * again on a save of any file the stack loaded.
 */
export const ChatQueuesFromBindings = Layer.mergeAll(...Arr.map(ChatQueues, layerFromBinding)).pipe(
  Layer.provide(AWS.SQS.SendMessageHttp),
)
