import { Effect } from 'effect'
import { Spy } from 'effect/testing'

import { ranWith } from '@app-template/packages/testing'

import { type MessageOf, MessageQueue, type QueueClass } from '#aws/queue/message-queue'
import type { QueueError } from '#aws/queue/queue-error'

/** A stub of the sends of `queues`: each sends every message through `send`. */
export const layerMessageQueueTest = <const Q extends ReadonlyArray<QueueClass>>(
  queues: Q,
  send: (message: MessageOf<Q[number]>) => Effect.Effect<void, QueueError>,
) => MessageQueue.layerSends(queues, () => Effect.succeed({ send }))

/**
 * A recorder standing in for the sends of `queues`: keeps each message sent to any of them in
 * `sent`, in order.
 */
export function recordMessages<const Q extends ReadonlyArray<QueueClass>>(queues: Q) {
  const sent = Spy.effect((_message: MessageOf<Q[number]>) => Effect.void)
  return { layer: layerMessageQueueTest(queues, sent), sent: ranWith(sent) }
}
