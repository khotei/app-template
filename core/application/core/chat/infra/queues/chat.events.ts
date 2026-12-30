import { Schema } from 'effect'

import { ChatId, MessageId, RunId } from '@app-template/domain/chat'
import { UserId } from '@app-template/domain/user'

/** The ids every chat event carries: its chat, the chat's user and the message it is about. */
const ids = { chatId: ChatId, messageId: MessageId, userId: UserId }

/** The ids of an event the reply hears: its Run too, so its delivery never takes a later one. */
const replyIds = { ...ids, runId: RunId }

/** The user's message `messageId` was stored in the chat `chatId`, of the user `userId`. */
export class UserMessageCreated extends Schema.TaggedClass<UserMessageCreated>()(
  'UserMessageCreated',
  replyIds,
) {}

/** The user retried the reply to their message `messageId`, in the chat `chatId`, of `userId`. */
export class MessageRetried extends Schema.TaggedClass<MessageRetried>()(
  'MessageRetried',
  replyIds,
) {}

/** The user `userId` created the chat `chatId` with no title, `messageId` its first message. */
export class ChatInitialized extends Schema.TaggedClass<ChatInitialized>()(
  'ChatInitialized',
  ids,
) {}
