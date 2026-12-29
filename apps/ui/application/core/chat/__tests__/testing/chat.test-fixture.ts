import { ChatId } from '#chat/domain/chat/chat.util'
import { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import { MessageId, MessageText } from '#chat/domain/message/message.util'
import type { RunStatus } from '#chat/domain/run/run.model'

/** A fixture: the id of the chat `firstMessage` opened. */
export const chatId = ChatId.make('0192d4e0-7b3a-7c00-8000-000000000020')

/** A fixture: the question of `firstMessage`, as a form asks it. */
export const firstQuestion = MessageText.make('Plan a weekend in Lisbon')

/** A fixture: the first message of the chat, its reply still to come. */
export const firstMessage = new UserMessage({
  id: MessageId.make('0192d4e0-7b3a-7c00-8000-000000000030'),
  runStatus: 'queued',
  text: firstQuestion,
})

/** A fixture: `firstMessage` as read once its Run is `runStatus`. */
export const firstMessageAt = (runStatus: RunStatus) =>
  new UserMessage({ ...firstMessage, runStatus })

/** A fixture: the assistant's reply to `firstMessage`. */
export const sureMessage = new AssistantMessage({
  id: MessageId.make('0192d4e0-7b3a-7c00-8000-000000000032'),
  text: 'Sure.',
})

/** A fixture: the chat's messages while the first reply is still to come. */
export const awaitedMessages = [firstMessageAt('started')]

/** A fixture: the chat's messages once `sureMessage` replied. */
export const repliedMessages = [firstMessageAt('completed'), sureMessage]

/** A fixture: the question of `secondMessage`, as a form asks it. */
export const secondQuestion = MessageText.make('And in Porto?')

/** A fixture: a second question asked after `sureMessage`, its reply still to come. */
export const secondMessage = new UserMessage({
  id: MessageId.make('0192d4e0-7b3a-7c00-8000-000000000040'),
  runStatus: 'queued',
  text: secondQuestion,
})

/** A fixture: a text of Markdown, with a directive and a tag that it has no form for. */
export const markdownText = '**Lisbon**\n\n::Note\n\n<b>Porto</b>'

/** A fixture: the chat's messages where the question and its reply are both `markdownText`. */
export const markdownMessages = [
  new UserMessage({ ...firstMessageAt('completed'), text: markdownText }),
  new AssistantMessage({ ...sureMessage, text: markdownText }),
]
