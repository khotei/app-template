import { Schema } from 'effect'

import { UserId } from '@app-template/application/user'
import { EventQueue } from '@app-template/packages/aws/queue'

import { ChatId } from '#chat/domain/chat.util'
import { MessageId } from '#chat/domain/message.util'

/** The ids every chat event carries: its chat, the chat's user and the message it is about. */
const ids = { chatId: ChatId, userId: UserId, messageId: MessageId }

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

/** The chat's events, told apart on their queue by `_tag`: the one list of them. */
export const ChatEvent = Schema.Union([UserMessageCreated, MessageRetried, ChatInitialized])

/** The queue of the chat's events, which the worker's one Lambda reads. */
export class ChatEventQueue extends EventQueue<ChatEventQueue>()(
  '@app-template/application/chat/infrastructure/ChatEventQueue',
  { name: 'chat-events', schema: ChatEvent },
) {}
