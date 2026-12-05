import { Duration } from 'effect'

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
