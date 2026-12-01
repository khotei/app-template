import { Array as Arr, type Context, type Effect, Layer, Ref } from 'effect'

import type { QueueSender, QueueSenderKey } from '#aws/queue/queue.sender'
import type { QueueError } from '#aws/queue/queue-error'

/** A message the recording sender took, under its queue's name. */
export interface SentMessage {
  readonly queue: string
  readonly message: unknown
}

type Key = QueueSenderKey & Context.Key<unknown, QueueSender<never>>

/** A module's list of its queue senders' keys, each the key of its own service. */
type QueueSenderKeys<Keys extends Arr.NonEmptyReadonlyArray<QueueSenderKey>> = {
  readonly [K in keyof Keys]: Keys[K] & Context.Key<unknown, QueueSender<never>>
}

/** Each key's service, sending through `send` with the key's queue. */
const layerEach = <Keys extends Arr.NonEmptyReadonlyArray<QueueSenderKey>>(
  keys: QueueSenderKeys<Keys>,
  send: (key: Key, message: unknown) => Effect.Effect<void, QueueError>,
): Layer.Layer<Context.Service.Identifier<Keys[number]>> => {
  const all: Arr.NonEmptyReadonlyArray<Key> = keys
  return Layer.mergeAll(
    ...Arr.map(all, (key) => Layer.succeed(key, { send: (message) => send(key, message) })),
  )
}

/** Each key's service, sending every message through `send`. */
export const layerQueuesTest = <Keys extends Arr.NonEmptyReadonlyArray<QueueSenderKey>>(
  keys: QueueSenderKeys<Keys>,
  send: (message: unknown) => Effect.Effect<void, QueueError>,
) => layerEach(keys, (_, message) => send(message))

/** Each key's service, keeping each message it sends in `sent`, in order. */
export function recordMessages<Keys extends Arr.NonEmptyReadonlyArray<QueueSenderKey>>(
  keys: QueueSenderKeys<Keys>,
) {
  const sent = Ref.makeUnsafe<ReadonlyArray<SentMessage>>([])
  const layer = layerEach(keys, (key, message) =>
    Ref.update(sent, Arr.append({ queue: key.queue.name, message })),
  )
  return { sent: Ref.get(sent), layer }
}
