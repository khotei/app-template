import { DateTime, Option } from 'effect'

import { ChatId, ChatTitle, MessageId, type RunStatus } from '@app-template/domain/chat'

import { UiChat, UiChatPage } from '#chat/domain/chat/chat.model'
import { UiAssistantMessage, UiUserMessage } from '#chat/domain/message/message.model'
import { MessageString } from '#chat/domain/message/message.util'

/** A fixture: the id of the chat `firstMessage` opened. */
export const chatId = ChatId.make('0192d4e0-7b3a-7c00-8000-000000000020')

/** A fixture: the question of `firstMessage`, as a form asks it. */
export const firstQuestion = MessageString.make('Plan a weekend in Lisbon')

/** A fixture: the first message of the chat, its reply still to come. */
export const firstMessage = UiUserMessage.make({
  id: MessageId.make('0192d4e0-7b3a-7c00-8000-000000000030'),
  run: { status: 'queued' },
  text: firstQuestion,
})

/** A fixture: `firstMessage` as read once its Run is `status`. */
export const firstMessageAt = (status: RunStatus) =>
  UiUserMessage.make({ ...firstMessage, run: { status } })

/** A fixture: the assistant's reply to `firstMessage`. */
export const sureMessage = UiAssistantMessage.make({
  id: MessageId.make('0192d4e0-7b3a-7c00-8000-000000000032'),
  run: { status: 'completed' },
  text: 'Sure.',
})

/** A fixture: the chat's messages while the first reply is still to come. */
export const awaitedMessages = [firstMessageAt('started')]

/** A fixture: the chat's messages once `sureMessage` replied. */
export const repliedMessages = [firstMessageAt('completed'), sureMessage]

/** A fixture: the question of `secondMessage`, as a form asks it. */
export const secondQuestion = MessageString.make('And in Porto?')

/** A fixture: a second question asked after `sureMessage`, its reply still to come. */
export const secondMessage = UiUserMessage.make({
  id: MessageId.make('0192d4e0-7b3a-7c00-8000-000000000040'),
  run: { status: 'queued' },
  text: secondQuestion,
})

/** A fixture: the instant the chat `chatId` was created at. */
export const chatCreatedAt = DateTime.makeUnsafe('2026-12-28T10:00:00.000Z')

/** A fixture: the chat `firstMessage` opened, read as it was created, replied and titled. */
export const titledChat = UiChat.make({
  createdAt: chatCreatedAt,
  id: chatId,
  readAt: chatCreatedAt,
  run: Option.some({ status: 'completed' }),
  title: Option.some(ChatTitle.make('Weekend in Lisbon')),
})

/** A fixture: `titledChat` as read once its newest Run is `status`. */
export const titledChatAt = (status: RunStatus) =>
  UiChat.make({ ...titledChat, run: Option.some({ status }) })

/** A fixture: `titledChat` with no title. */
export const untitledChat = UiChat.make({ ...titledChat, title: Option.none() })

/** A fixture: a chat created before `titledChat`. */
export const olderChat = UiChat.make({
  ...titledChat,
  createdAt: DateTime.subtract(chatCreatedAt, { days: 1 }),
  id: ChatId.make('0192d4e0-7b3a-7c00-8000-000000000019'),
  title: Option.some(ChatTitle.make('A queue on SQS or in Postgres')),
})

/** A fixture: the newest page of the user's chats, `olderChatPage` after it. */
export const titledChatPage = UiChatPage.make({
  items: [titledChat],
  nextCursor: Option.some(olderChat.id),
})

/** A fixture: the last page of the user's chats. */
export const olderChatPage = UiChatPage.make({ items: [olderChat], nextCursor: Option.none() })
