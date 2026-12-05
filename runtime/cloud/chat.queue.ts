import * as AWS from '@alchemy.run/aws'
import { Duration, Effect, Layer } from 'effect'

import type { ChatEventQueue } from '@app-template/application/chat'

import { QueueWithDeadLetter } from '#runtime/resources/queue-with-dead-letter'

/**
 * The queue of the chat's events, which the worker's Lambda reads. Its id is `ChatEventQueue`'s
 * name, checked by type alone, as the stack loads no app, so a rename there fails typecheck here;
 * its visibility is Lambda's ceiling.
 */
export class ChatQueue extends QueueWithDeadLetter(
  'chat-events' satisfies (typeof ChatEventQueue)['queue']['name'],
  { maxReceiveCount: 3, visibilityTimeout: Duration.minutes(15) },
) {}

/**
 * `ChatEventQueue`'s service over Alchemy's `SendMessage` binding to `ChatQueue`, for a Lambda's
 * init, which passes the class, as the stack loads no app: the binding grants the Lambda the send
 * to that queue alone and puts the queue's URL in its environment, which the send reads where the
 * Lambda runs.
 */
export const layerChatEventQueueFromBinding = (chatEventQueue: typeof ChatEventQueue) =>
  Effect.gen(function* () {
    const sendMessage = yield* AWS.SQS.SendMessage(ChatQueue)
    return chatEventQueue.layerOver((MessageBody) => sendMessage({ MessageBody }))
  }).pipe(Layer.unwrap, Layer.provide(AWS.SQS.SendMessageHttp))
