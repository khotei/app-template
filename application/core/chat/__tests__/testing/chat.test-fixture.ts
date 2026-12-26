import { DateTime, Option, Struct } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { LlmError } from '@app-template/kernel/llm/model'
import { epoch } from '@app-template/packages/testing'

import { Chat } from '#chat/domain/chat/chat.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import type { UserMessageParts } from '#chat/domain/message/message-factory'
import { AskedMessage, AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'
import {
  CompletedRun,
  FailedRun,
  QueuedRun,
  type Run,
  type RunUsage,
  StartedRun,
} from '#chat/domain/run/run.model'
import { RunId } from '#chat/domain/run/run.util'
import type { ChatAssistantAnswer } from '#chat/infra/adapters/chat-assistant.llm'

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
/** A fixture: the id and times `queuedRun` was made with. */
export const queuedRunGenerated = Struct.pick(queuedRun, ['createdAt', 'id', 'updatedAt'])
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

/** A fixture: the Run a retry of `failedRun` queues, a second later. */
export const retriedRun = new QueuedRun({
  ...queuedRun,
  createdAt: DateTime.makeUnsafe(1000),
  id: RunId.make('0192d4e0-7b3a-7c00-8000-000000000033'),
  updatedAt: DateTime.makeUnsafe(1000),
})
/** A fixture: the id and times `retriedRun` was made with. */
export const retriedRunGenerated = Struct.pick(retriedRun, ['createdAt', 'id', 'updatedAt'])

/** A fixture: `queuedRun` as read before `epoch`, so the Run a write returns at `epoch` differs. */
export const readQueued = new QueuedRun({ ...queuedRun, updatedAt: DateTime.makeUnsafe(-1000) })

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

/** A fixture: `firstMessage` as its ask makes it, always with a queued Run. */
export const askedMessage = new AskedMessage({ ...firstMessage, run: queuedRun })

/** A fixture: what `askedMessage` is made of, its ids and times those of it and its Run. */
export const userMessageParts = {
  generated: { message: Struct.pick(firstMessage, ['createdAt', 'id']), run: queuedRunGenerated },
  text: firstMessage.text,
} satisfies UserMessageParts

/** A fixture: the assistant's message `completedRun` names, of `sureReply`'s text. */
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

/** A fixture: the reply a case's assistant Fake returns in place of the LLM's, of `runUsage`. */
export const sureReply = {
  text: 'Sure.',
  usage: runUsage,
} satisfies ChatAssistantAnswer<'reply'>
