import { Duration } from 'effect'

import { MessageQueue } from '@app-template/core-packages/aws/queue'

import { ChatInitialized, MessageRetried, UserMessageCreated } from '#chat/infra/queues/chat.events'

/** The deliveries of a message its handler fails before it waits in the dead-letter queue. */
const maxReceiveCount = 3

/**
 * How a reply's queue delivers: with a long visibility, as a reply may take minutes.
 *
 * WORKAROUND(no issue): Alchemy beta.88 caps a Lambda's timeout at 900 s, where AWS allows
 * 1,800 s, so the visibility stays at that cap. It can rise once Alchemy raises its own.
 */
const replyDelivery = { maxReceiveCount, visibilityTimeout: Duration.minutes(15) }

export class UserMessageCreatedQueue extends MessageQueue.Class<UserMessageCreatedQueue>()(
  'user-message-created',
  {
    message: UserMessageCreated,
    ...replyDelivery,
  },
) {}

export class MessageRetriedQueue extends MessageQueue.Class<MessageRetriedQueue>()(
  'message-retried',
  {
    message: MessageRetried,
    ...replyDelivery,
  },
) {}

/** A title takes seconds, so its queue delivers a stuck one again after two minutes. */
export class ChatInitializedQueue extends MessageQueue.Class<ChatInitializedQueue>()(
  'chat-initialized',
  { maxReceiveCount, message: ChatInitialized, visibilityTimeout: Duration.minutes(2) },
) {}
