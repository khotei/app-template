import { Array as Arr, type Context, type Effect, Layer, Ref } from 'effect'

import type { EventQueueShape } from '#aws/queue/event-queue'
import type { QueueError } from '#aws/queue/queue-error'

/** The key of an event's queue, as `EventQueue` declares it. */
type Key = Context.Key<unknown, EventQueueShape<never>>

/** The event a queue's key sends. */
type EventOf<K extends Key> = Parameters<Context.Service.Shape<K>['send']>[0]

/** The key's service, sending every event through `send`. */
export const layerQueueTest = <K extends Key>(
  key: K,
  send: (event: EventOf<K>) => Effect.Effect<void, QueueError>,
): Layer.Layer<Context.Service.Identifier<K>> => Layer.succeed(key, { send })

/** The key's service, keeping each event it sends in `sent`, in order. */
export function recordMessages<K extends Key>(key: K) {
  const sent = Ref.makeUnsafe<ReadonlyArray<EventOf<K>>>([])
  const layer = layerQueueTest(key, (event) => Ref.update(sent, Arr.append(event)))
  return { sent: Ref.get(sent), layer }
}
