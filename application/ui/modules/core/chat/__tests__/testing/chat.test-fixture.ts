import { Array as Arr, DateTime, Option } from 'effect'

import {
  Chat,
  ChatId,
  ChatTitle,
  type Message,
  type MessageId,
  type RunStatus,
  UserMessage,
} from '@app-template/domain/chat'
import {
  cancelledRun,
  completedRun,
  failedRun,
  firstMessage,
  queuedRun,
  startedRun,
  sureMessage,
  userMessageAt,
  withNewest,
} from '@app-template/domain/chat/testing'

import { MessageString } from '#chat/domain/message/message.util'

const runs = {
  cancelled: cancelledRun,
  completed: completedRun,
  failed: failedRun,
  queued: queuedRun,
  started: startedRun,
} as const satisfies Record<RunStatus, unknown>

/** A fixture: the chat `firstMessage` opened, as its creation answers it. */
export const firstChat = withNewest(queuedRun)

/** A fixture: the question of `firstMessage`, as a form asks it. */
export const firstQuestion = MessageString.make(firstMessage.text)

/** A fixture: `firstMessage` as read once its Run is `status`. */
export const firstMessageAt = (status: RunStatus) =>
  new UserMessage({ ...firstMessage, run: runs[status] })

/** A fixture: the chat's messages while the first reply is still to come. */
export const awaitedMessages = [firstMessageAt('started')]

/** A fixture: the chat's messages once `sureMessage` replied. */
export const repliedMessages = [firstMessageAt('completed'), sureMessage]

/** A fixture: a page of `messages`, given oldest first, and by default a chat's only one. */
export const messagePage = (
  messages: ReadonlyArray<Message>,
  nextCursor: Option.Option<MessageId> = Option.none(),
) => ({ items: Arr.reverse(messages), nextCursor })

/** A fixture: the question of `secondMessage`, as a form asks it. */
export const secondQuestion = MessageString.make('And in Porto?')

/** A fixture: a second question asked after `sureMessage`, its reply still to come. */
export const secondMessage = userMessageAt(1, secondQuestion)

/** A fixture: `chat` as read once it is titled and its newest Run is `status`. */
export const titledChatAt = (status: RunStatus) =>
  new Chat({
    ...withNewest(runs[status]),
    title: Option.some(ChatTitle.make('Weekend in Lisbon')),
  })

/** A fixture: `chat` replied and titled. */
export const titledChat = titledChatAt('completed')

/** A fixture: `titledChat` with no title. */
export const untitledChat = withNewest(completedRun)

/** A fixture: a chat created before `titledChat`. */
export const olderChat = new Chat({
  ...titledChat,
  createdAt: DateTime.subtract(titledChat.createdAt, { days: 1 }),
  id: ChatId.make('0192d4e0-7b3a-7c00-8000-000000000019'),
  title: Option.some(ChatTitle.make('A queue on SQS or in Postgres')),
})
