import { DateTime, Option } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { LlmError } from '@app-template/kernel/llm/model'
import { epoch } from '@app-template/packages/testing'

import { Chat, ChatTitle } from '#chat/domain/chat/chat.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'
import {
  CancelledRun,
  CompletedRun,
  FailedRun,
  QueuedRun,
  type Run,
  type RunUsage,
  StartedRun,
} from '#chat/domain/run/run.model'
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

/** A fixture: the user who owns `chat` and each message and Run of this file. */
export const owner = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')
/** A fixture: a user who owns no chat of this file. */
export const stranger = UserId.make('0192d4e0-7b3a-7c00-8000-000000000011')

/**
 * A fixture: an untitled chat of `owner`, created at `epoch`, so a later write shows as a moved
 * `updatedAt`.
 */
export const chat = new Chat({
  context: Option.none(),
  createdAt: epoch,
  id: chatId,
  title: Option.none(),
  updatedAt: epoch,
  userId: owner,
})

/** A fixture: 17 minutes past `epoch`, when an active Run last written at `epoch` is overdue. */
export const overdueAt = DateTime.addDuration(epoch, '17 minutes')

/** A fixture: a title a user or the assistant gives `chat`. */
export const lisbonWeekend = ChatTitle.make('Lisbon weekend')

/** A fixture: a reply's usage whose prompt the cache served in part. */
export const runUsage: RunUsage = {
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  model: 'claude-sonnet-5-5',
  outputTokens: 5,
  promptTokens: 130,
}

/** A fixture: the Run an ask of `firstMessage` queues. */
export const queuedRun = new QueuedRun({
  chatId,
  createdAt: epoch,
  id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000031'),
  status: 'queued',
  updatedAt: epoch,
  userId: owner,
  userMessageId: messageId,
})
/** A fixture: `queuedRun` started. */
export const startedRun = new StartedRun({ ...queuedRun, status: 'started' })
/** A fixture: `queuedRun` answered by the assistant's message `…32`, of `runUsage`. */
export const completedRun = new CompletedRun({
  ...queuedRun,
  assistantMessageId: MessageId.make('0192d4e0-7b3a-7c00-8000-000000000032'),
  status: 'completed',
  usage: runUsage,
})
/** A fixture: `queuedRun` failed by `assistantOverloaded`. */
export const failedRun = new FailedRun({
  ...queuedRun,
  failure: { cause: 'LlmError: 529 overloaded' },
  status: 'failed',
})

/** A fixture: `queuedRun` cancelled by its user. */
export const cancelledRun = new CancelledRun({ ...queuedRun, status: 'cancelled' })

/** A fixture: the Run a retry of `failedRun` queues, a second later. */
export const retriedRun = new QueuedRun({
  ...queuedRun,
  createdAt: DateTime.makeUnsafe(1000),
  id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000033'),
  updatedAt: DateTime.makeUnsafe(1000),
})

/** A fixture: the first message of `chat`, the one its title reads, with its queued Run. */
export const firstMessage = new UserMessage({
  author: 'user',
  chatId,
  createdAt: epoch,
  id: messageId,
  run: queuedRun,
  text: 'Plan a weekend in Lisbon',
  userId: owner,
})

/** A fixture: the assistant's message `completedRun` names, saying "Sure.". */
export const sureMessage = new AssistantMessage({
  author: 'assistant',
  chatId,
  createdAt: epoch,
  id: completedRun.assistantMessageId,
  run: completedRun,
  text: 'Sure.',
  userId: owner,
})

const historyId = (n: number) => MessageId.make(`0192d4e0-7b3a-7c00-8000-00000000005${n}`)

// A second apart: messages sharing a `createdAt` come back in no defined order.
const historyAt = (n: number) => DateTime.makeUnsafe(n * 1000)

/** A fixture: the user's message at place `n` of `chat`'s history, with `run`, queued by default. */
export const userMessageAt = (
  n: number,
  text: string,
  run: Run = new QueuedRun({ ...queuedRun, userMessageId: historyId(n) }),
) =>
  new UserMessage({
    author: 'user',
    chatId,
    createdAt: historyAt(n),
    id: historyId(n),
    run,
    text,
    userId: owner,
  })

/** A fixture: the assistant's message at place `n` of `chat`'s history, written by a Run of `usage`. */
export const assistantMessageAt = (n: number, text: string, usage: RunUsage = runUsage) =>
  new AssistantMessage({
    author: 'assistant',
    chatId,
    createdAt: historyAt(n),
    id: historyId(n),
    run: new CompletedRun({ ...completedRun, assistantMessageId: historyId(n), usage }),
    text,
    userId: owner,
  })

/** A fixture: `chat` as read with `newest`, its newest Run. */
export const withNewest = (newest: Run) => new Chat({ ...chat, run: Option.some(newest) })

/** A fixture: a user's `message` as read once a Run of `usage` answered it. */
export const answeredBy = (message: UserMessage, usage: RunUsage = runUsage) =>
  new UserMessage({
    ...message,
    run: new CompletedRun({ ...completedRun, usage, userMessageId: message.id }),
  })

/** A fixture: the message that opens a cut chat's context, holding `compacted`. */
export const summaryMessage = (compacted: string) => ({
  author: 'user' as const,
  text: `Earlier messages of this conversation are not shown to you. A summary of them:\n\n${compacted}`,
})
