import { Schema } from 'effect'

import { UserId } from '@app-template/application/user/domain'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageId } from '#chat/domain/message/message.util'

/** The ids every chat event carries: its chat, the chat's user and the message it is about. */
const ids = { chatId: ChatId, messageId: MessageId, userId: UserId }

/** The user's message `messageId` was stored in the chat `chatId`, of the user `userId`. */
export class UserMessageCreated extends Schema.TaggedClass<UserMessageCreated>()(
  'UserMessageCreated',
  ids,
) {}

/** The user retried the reply to their message `messageId`, in the chat `chatId`, of `userId`. */
export class MessageRetried extends Schema.TaggedClass<MessageRetried>()('MessageRetried', ids) {}

/** The user `userId` created the chat `chatId` with no title, `messageId` its first message. */
export class ChatInitialized extends Schema.TaggedClass<ChatInitialized>()(
  'ChatInitialized',
  ids,
) {}
