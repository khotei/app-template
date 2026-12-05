import * as AWS from '@alchemy.run/aws'
import { Duration, Effect, Layer } from 'effect'

import type { ChatEventQueue } from '@app-template/application/chat'
import { ResourceName } from '@app-template/kernel/aws'

/**
 * The name of the chat's events' queue, which `ChatEventQueue` holds: checked by type alone, as
 * the stack loads no app, so a rename there fails typecheck here.
 */
export const chatEventQueueName = 'chat-events' satisfies (typeof ChatEventQueue)['queue']['name']

/**
 * How the chat's events' queue delivers a message: again once its visibility has passed, Lambda's
 * ceiling, which the worker's Lambda sets its timeout below, and to the dead-letter queue once
 * delivered `maxReceiveCount` times unacknowledged.
 */
export const chatEventQueueDelivery = {
  maxReceiveCount: 3,
  visibilityTimeout: Duration.minutes(15),
} as const

/** The queue of the chat's events, which the worker's Lambda reads, with its dead-letter queue. */
export const ChatEvents = Effect.gen(function* () {
  const { maxReceiveCount, visibilityTimeout } = chatEventQueueDelivery

  const deadLetter = yield* AWS.SQS.Queue(ResourceName.buildDeadLetter(chatEventQueueName), {})
  return yield* AWS.SQS.Queue(chatEventQueueName, {
    visibilityTimeout,
    redrivePolicy: { deadLetterTargetArn: deadLetter.queueArn, maxReceiveCount },
  })
})

/**
 * `ChatEventQueue`'s service over Alchemy's `SendMessage` binding to its queue, for a Lambda's
 * init, which passes the class, as the stack loads no app: the binding grants the Lambda the send
 * to that queue alone and puts the queue's URL in its environment, which the send reads where the
 * Lambda runs.
 */
export const layerChatEventQueueFromBinding = (chatEventQueue: typeof ChatEventQueue) =>
  Effect.gen(function* () {
    const queue = yield* ChatEvents
    const sendMessage = yield* AWS.SQS.SendMessage(queue)
    return chatEventQueue.layerOver((MessageBody) => sendMessage({ MessageBody }))
  }).pipe(Layer.unwrap, Layer.provide(AWS.SQS.SendMessageHttp))
