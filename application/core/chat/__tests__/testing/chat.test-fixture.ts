import { DateTime, Option } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { LlmError } from '@app-template/kernel/llm/model'
import { epoch } from '@app-template/packages/testing'

import { AssistantReply } from '#chat/domain/assistant-reply/assistant-reply.model'
import { Chat } from '#chat/domain/chat/chat.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { Message } from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'
import { Run, type RunStatus, type RunUsage } from '#chat/domain/run/run.model'
import { RunId } from '#chat/domain/run/run.util'

/**
 * A fixture: the `LlmError` a case's assistant Fake fails with in place of the LLM's, as a call
 * ends once its retries run out.
 */
export const assistantOverloaded = new LlmError({ message: '529 overloaded' })

/** A fixture: the id of `chat`, which `firstMessage`, `queuedRun` and the history belong to. */
export const chatId = ChatId.make('0192d4e0-7b3a-7c00-8000-000000000020')
/** A fixture: the id of `firstMessage`. */
export const messageId = MessageId.make('0192d4e0-7b3a-7c00-8000-000000000030')
/** A fixture: a chat id no case's repository Mock finds, for a chat that is not there. */
export const unknownChatId = ChatId.make('0192d4e0-7b3a-7c00-8000-000000000038')

/** A fixture: the user who owns `chat` and each message and Run of this file. */
export const owner = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

/**
 * A fixture: an untitled chat of `owner`, created at `epoch`, so a later write shows as a moved
 * `updatedAt`.
 */
export const chat = new Chat({ id: chatId, userId: owner, createdAt: epoch, updatedAt: epoch })

/** A fixture: the first message of `chat`, the one its title reads. */
export const firstMessage = new Message({
  author: 'user',
  id: messageId,
  chatId,
  userId: owner,
  text: 'Plan a weekend in Lisbon',
  createdAt: epoch,
})

const historyId = (n: number) => MessageId.make(`0192d4e0-7b3a-7c00-8000-00000000005${n}`)

// A second apart: messages sharing a `createdAt` come back in no defined order.
const historyAt = (n: number) => DateTime.makeUnsafe(n * 1000)

/** A fixture: the user's message at place `n` of `chat`'s history. */
export const userMessageAt = (n: number, text: string) =>
  new Message({
    author: 'user',
    id: historyId(n),
    chatId,
    userId: owner,
    text,
    createdAt: historyAt(n),
  })

/** A fixture: the assistant's message at place `n` of `chat`'s history. */
export const assistantMessageAt = (n: number, text: string) =>
  new Message({
    author: 'assistant',
    id: historyId(n),
    chatId,
    userId: owner,
    text,
    createdAt: historyAt(n),
  })

/** A fixture: the Run an ask of `firstMessage` queues. */
export const queuedRun = new Run({
  id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000031'),
  chatId,
  userId: owner,
  userMessageId: firstMessage.id,
  createdAt: epoch,
  updatedAt: epoch,
})

/** A fixture: `queuedRun` moved to `status`. */
export const buildRunAt = (status: RunStatus) => new Run({ ...queuedRun, status })

/** A fixture: `chat` as read with `newest`, its newest Run. */
export const withNewest = (newest: Run) => new Chat({ ...chat, run: Option.some(newest) })

/** A fixture: a reply's usage whose prompt the cache served in part. */
export const runUsage: RunUsage = {
  model: 'claude-sonnet-5-5',
  promptTokens: 130,
  outputTokens: 5,
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
}

/**
 * A fixture: `message` as read once a Run of `usage` answered it: a user's newest Run, a reply's
 * own.
 */
export const answeredBy = (message: Message, usage: RunUsage = runUsage) =>
  new Message({
    ...message,
    run: Option.some(new Run({ ...queuedRun, status: 'done', usage: Option.some(usage) })),
  })

/** A fixture: the reply a case's assistant Fake returns in place of the LLM's, of `runUsage`. */
export const sureReply = new AssistantReply({ text: 'Sure.', usage: runUsage })
