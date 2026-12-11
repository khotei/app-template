import { type Context, Duration } from 'effect'

import { UserId } from '@app-template/application/user'
import { MessageQueue, QueueMessage } from '@app-template/packages/aws/queue'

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
export class UserMessageCreated extends QueueMessage<UserMessageCreated>()(
  'UserMessageCreated',
  ids,
  { name: 'user-message-created', ...replyDelivery },
) {}

/** The user retried the reply to their message `messageId`, in the chat `chatId`, of `userId`. */
export class MessageRetried extends QueueMessage<MessageRetried>()('MessageRetried', ids, {
  name: 'message-retried',
  ...replyDelivery,
}) {}

/**
 * The chat `chatId`, of the user `userId`, got its first user message, `messageId`. A title takes
 * seconds, so its queue delivers a stuck one again after two minutes.
 */
export class ChatInitialized extends QueueMessage<ChatInitialized>()('ChatInitialized', ids, {
  name: 'chat-initialized',
  visibilityTimeout: Duration.minutes(2),
  maxReceiveCount: 3,
}) {}

/**
 * The chat's messages, each on its own queue: the group the stack derives its queues from, the api
 * sends and the worker handles.
 */
export const ChatQueueGroup = MessageQueue.group('chat', [
  UserMessageCreated,
  MessageRetried,
  ChatInitialized,
])

/** The service that sends the chat's messages, each to its own queue. */
export const ChatQueue = MessageQueue.of(ChatQueueGroup)

export type ChatQueue = Context.Service.Identifier<typeof ChatQueue>
