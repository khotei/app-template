import { Duration } from 'effect'

import { MessageQueue } from '@app-template/packages/aws/queue'

import { ChatInitialized, MessageRetried, UserMessageCreated } from '#chat/queues/chat.events'

export { ChatInitialized, MessageRetried, UserMessageCreated }

/**
 * How a reply's queue delivers: its visibility is the longest a Lambda may run here (Alchemy
 * beta.88 caps one at 900 s; AWS allows 1,800 s), as a reply may take minutes, and a message the
 * reply failed three times waits in the dead-letter queue.
 */
const replyDelivery = { visibilityTimeout: Duration.minutes(15), maxReceiveCount: 3 }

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
  { message: ChatInitialized, visibilityTimeout: Duration.minutes(2), maxReceiveCount: 3 },
) {}
