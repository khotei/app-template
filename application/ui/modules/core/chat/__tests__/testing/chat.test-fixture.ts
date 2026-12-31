import { ChatId, MessageId, type RunStatus } from '@app-template/domain/chat'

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
