import { Array as Arr, Effect, Ref } from 'effect'

import { layerQueues, listenerKey, type QueueClass } from '#aws/queue/message-queue'
import type { QueueError } from '#aws/queue/queue-error'

/** The message a queue of `Q` carries. */
type MessageOf<Q extends QueueClass> = Q['message']['Type']

/** The services of `queues`, each sending every message through `send`. */
export const layerMessageQueueTest = <const Q extends ReadonlyArray<QueueClass>>(
  queues: Q,
  send: (message: MessageOf<Q[number]>) => Effect.Effect<void, QueueError>,
) => layerQueues(queues, () => Effect.succeed({ send }))

/** The services of `queues`, keeping each message sent to any of them in `sent`, in order. */
export function recordMessages<const Q extends ReadonlyArray<QueueClass>>(queues: Q) {
  const sent = Ref.makeUnsafe<ReadonlyArray<MessageOf<Q[number]>>>([])
  const layer = layerMessageQueueTest(queues, (message) => Ref.update(sent, Arr.append(message)))
  return { sent: Ref.get(sent), layer }
}

/** The listener of `queue` in context: its run on a batch, as a poll or an event source runs it. */
export const readListener = <Q extends QueueClass>(queue: Q) =>
  Effect.gen(function* () {
    return yield* listenerKey<Q['queueName']>(queue.queueName)
  })
