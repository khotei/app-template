import { Array as Arr, type Context, type Effect, Layer, Ref } from 'effect'

import type { EventQueueShape } from '#aws/queue/event-queue'
import type { QueueError } from '#aws/queue/queue-error'

/** A message the recording queue took, under its queue's name. */
export interface SentMessage {
  readonly queue: string
  readonly message: unknown
}

/** The key of an event's queue, as `EventQueue` declares it, with its queue's name. */
type Key = Context.Key<unknown, EventQueueShape<never>> & {
  readonly queue: { readonly name: string }
}

/** Each key's service, sending through `send` with the key's queue. */
const layerEach = <Keys extends Arr.NonEmptyReadonlyArray<Key>>(
  keys: Keys,
  send: (key: Key, message: unknown) => Effect.Effect<void, QueueError>,
): Layer.Layer<Context.Service.Identifier<Keys[number]>> => {
  const all: Arr.NonEmptyReadonlyArray<Key> = keys
  return Layer.mergeAll(
    ...Arr.map(all, (key) => Layer.succeed(key, { send: (message) => send(key, message) })),
  )
}

/** Each key's service, sending every message through `send`. */
export const layerQueuesTest = <Keys extends Arr.NonEmptyReadonlyArray<Key>>(
  keys: Keys,
  send: (message: unknown) => Effect.Effect<void, QueueError>,
) => layerEach(keys, (_, message) => send(message))

/** Each key's service, keeping each message it sends in `sent`, in order. */
export function recordMessages<Keys extends Arr.NonEmptyReadonlyArray<Key>>(keys: Keys) {
  const sent = Ref.makeUnsafe<ReadonlyArray<SentMessage>>([])
  const layer = layerEach(keys, (key, message) =>
    Ref.update(sent, (all) => Arr.append(all, { queue: key.queue.name, message })),
  )
  return { sent: Ref.get(sent), layer }
}
