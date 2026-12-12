import { Duration, Schema } from 'effect'

import { UserId } from '@app-template/application/user'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { ChatId } from '#chat/domain/chat.util'
import { MessageId } from '#chat/domain/message.util'

/** The ids every chat message carries: its chat, the chat's user and the message it is about. */
const ids = { chatId: ChatId, userId: UserId, messageId: MessageId }

/**
 * How a reply's queue delivers: its visibility is the longest a Lambda may run here (Alchemy
 * beta.88 caps one at 900 s; AWS allows 1,800 s), as a reply may take minutes, and a message the
 * reply failed three times waits in the dead-letter queue.
 */
const replyDelivery = { visibilityTimeout: Duration.minutes(15), maxReceiveCount: 3 }

/** The user's message `messageId` was stored in the chat `chatId`, of the user `userId`. */
export class UserMessageCreated extends Schema.TaggedClass<UserMessageCreated>()(
  'UserMessageCreated',
  ids,
) {}

/** The user retried the reply to their message `messageId`, in the chat `chatId`, of `userId`. */
export class MessageRetried extends Schema.TaggedClass<MessageRetried>()('MessageRetried', ids) {}

/** The chat `chatId`, of the user `userId`, got its first user message, `messageId`. */
export class ChatInitialized extends Schema.TaggedClass<ChatInitialized>()(
  'ChatInitialized',
  ids,
) {}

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
