import { SQSService } from '@effect-aws/client-sqs'

import { Array as Arr, Effect, Layer, pipe, Ref } from 'effect'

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
  const sent = Ref.makeUnsafe<ReadonlyArray<MessageOf<Q[number]>>>([])
  const layer = layerMessageQueueTest(queues, (message) =>
    Ref.update(sent, (all) => Arr.append(all, message)),
  )
  return { sent: Ref.get(sent), layer }
}

/**
 * A scripted sequence standing in for SQS as a poll reads it: hands out the body `bodies` holds for
 * a queue's URL once, as a message whose id is that URL, then nothing; every hide and delete
 * succeeds.
 */
export const layerSqsDeliveringOnceTest = (bodies: ReadonlyMap<string, string>) => {
  const pending = new Map(bodies)
  return Layer.mock(SQSService, {
    getQueueAttributes: () =>
      Effect.succeed({ Attributes: { VisibilityTimeout: '30' }, $metadata: {} }),
    receiveMessage: ({ QueueUrl = '' }) => {
      const Body = pending.get(QueueUrl)
      pending.delete(QueueUrl)
      return pipe(
        Body,
        Effect.fromNullishOr,
        Effect.map((found) => ({
          Messages: [{ MessageId: QueueUrl, Body: found }],
          $metadata: {},
        })),
        Effect.catch(() => Effect.never),
      )
    },
    changeMessageVisibilityBatch: () =>
      Effect.succeed({ Successful: [], Failed: [], $metadata: {} }),
    deleteMessageBatch: () => Effect.succeed({ Successful: [], Failed: [], $metadata: {} }),
  })
}
