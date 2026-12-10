import { Array as Arr, type Context, type Effect, Layer, Ref } from 'effect'

import type { MessageQueueShape } from '#aws/queue/message-queue'
import type { QueueError } from '#aws/queue/queue-error'

/** The key of a module's message queue, as `MessageQueue.of` declares it. */
type Key = Context.Key<unknown, MessageQueueShape<never>>

/** The messages a queue's key sends. */
type MessageOf<K extends Key> = Parameters<Context.Service.Shape<K>['send']>[0]

/** The key's service, sending every message through `send`. */
export const layerMessageQueueTest = <K extends Key>(
  key: K,
  send: (message: MessageOf<K>) => Effect.Effect<void, QueueError>,
): Layer.Layer<Context.Service.Identifier<K>> => Layer.succeed(key, { send })

/** The key's service, keeping each message it sends in `sent`, in order. */
export function recordMessages<K extends Key>(key: K) {
  const sent = Ref.makeUnsafe<ReadonlyArray<MessageOf<K>>>([])
  const layer = layerMessageQueueTest(key, (message) => Ref.update(sent, Arr.append(message)))
  return { sent: Ref.get(sent), layer }
}
