import { DateTime, Option } from 'effect'

import {
  ChatNotFoundError,
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunActiveError,
  RunLimitReachedError,
} from '@app-template/api/rest'
import type { RunStatus } from '@app-template/domain/chat'
import { chatId, firstMessage, queuedRun, sureMessage } from '@app-template/domain/chat/testing'

import { answerJson } from '#api-client/testing'
import { olderChat, secondMessage, titledChat } from '#testing/chat/chat.test-fixture'

const { userId } = firstMessage
const createdAt = DateTime.formatIso(firstMessage.createdAt)

/** The fields a Run of a status fills. */
const runEndings = {
  cancelled: {},
  completed: { assistantMessageId: sureMessage.id },
  failed: {},
  queued: {},
  started: {},
} as const satisfies Record<RunStatus, object>

const apiRunAt = (status: RunStatus) => ({
  assistantMessageId: null,
  chatId,
  createdAt,
  id: queuedRun.id,
  status,
  updatedAt: createdAt,
  userId,
  userMessageId: firstMessage.id,
  ...runEndings[status],
})

/** A fixture: the path of the chat's messages. */
export const messagesPath = `/chats/${chatId}/messages`

/** A fixture: the call that reads the chat's messages. */
export const messagesRead = `GET ${messagesPath}`

/** A fixture: the call that reads the Run of `firstMessage`. */
export const runRead = `GET /chats/${chatId}/runs/${queuedRun.id}`

/** A stub of the api's answer of that Run, once it is `status`. */
export const answerRun = (status: RunStatus) => answerJson(apiRunAt(status))

/** A fixture: the chat `firstMessage` opens, as the api answers its creation. */
export const apiChat = {
  createdAt,
  id: chatId,
  run: apiRunAt('queued'),
  title: null,
  updatedAt: createdAt,
  userId,
}

/** A fixture: `titledChatAt(status)` as the api answers it. */
export const apiTitledChatAt = (status: RunStatus) => ({
  ...apiChat,
  run: apiRunAt(status),
  title: Option.getOrThrow(titledChat.title),
})

/** A fixture: the api's answer of a list that holds `titledChatAt(status)` alone. */
export const answerPageAt = (status: RunStatus) =>
  answerJson({ items: [apiTitledChatAt(status)], nextCursor: null })

/** A fixture: `olderChat` as the api answers it. */
export const apiOlderChat = {
  ...apiTitledChatAt('completed'),
  createdAt: DateTime.formatIso(olderChat.createdAt),
  id: olderChat.id,
  title: Option.getOrThrow(olderChat.title),
}

/** A fixture: `firstMessage` as the api answers it once its Run is `status`. */
export const apiFirstMessageAt = (status: RunStatus) => ({
  author: 'user',
  chatId,
  createdAt,
  id: firstMessage.id,
  run: apiRunAt(status),
  text: firstMessage.text,
  userId,
})

/** A fixture: `sureMessage` as the api answers it. */
export const apiSureMessage = {
  author: 'assistant',
  chatId,
  createdAt,
  id: sureMessage.id,
  run: apiRunAt('completed'),
  text: sureMessage.text,
  userId,
}

/** A fixture: `secondMessage` as the api answers it. */
export const apiSecondMessage = {
  ...apiFirstMessageAt('queued'),
  createdAt: DateTime.formatIso(secondMessage.createdAt),
  id: secondMessage.id,
  run: { ...apiRunAt('queued'), userMessageId: secondMessage.id },
  text: secondMessage.text,
}

/** A fixture: a page of a chat's messages as the api answers it, the newest first. */
export const apiMessagePage = (items: ReadonlyArray<object>, nextCursor: string | null = null) => ({
  items,
  nextCursor,
})

/** A fixture: a call refused as the api knows no such chat of the user. */
export const chatNotFoundError = new ChatNotFoundError({ id: chatId })

const renewsAt = DateTime.makeUnsafe('2026-12-28T20:00:00.000Z')

/** A fixture: an ask refused as the user's spend reached their limit. */
export const usageLimitError = new LlmUsageLimitReachedError({ renewsAt })

/** A fixture: an ask refused as every user's spend reached the global budget. */
export const usageBudgetError = new LlmUsageGlobalBudgetReachedError({ renewsAt })

/** A fixture: an ask refused as the user has as many active Runs as their limit. */
export const runLimitError = new RunLimitReachedError({ userId })

/** A fixture: an ask refused as the chat's newest Run is active. */
export const runActiveError = new RunActiveError({ id: queuedRun.id })
