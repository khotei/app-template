import { Cause, Struct } from 'effect'

import type { Minted } from '@app-template/packages/schema'

import type { UserMessage } from '#chat/domain/message/message.model'
import type { MessageId } from '#chat/domain/message/message.util'
import {
  type ActiveRun,
  CompletedRun,
  FailedRun,
  QueuedRun,
  type RunUsage,
  StartedRun,
} from '#chat/domain/run/run.model'

/**
 * Runs, one function each: `create…` makes a new one, handed its id and times as `minted`;
 * `moveTo…` makes the next variant of the one it is given. It checks nothing and stores nothing.
 */
export class RunFactory {
  /** The first Run of a user message. */
  static readonly createFirstRun = (
    message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>,
    minted: Minted<typeof QueuedRun>,
  ): QueuedRun =>
    new QueuedRun({
      ...minted,
      chatId: message.chatId,
      status: 'queued',
      userId: message.userId,
      userMessageId: message.id,
    })

  /** The next Run of the user message `failed` left with no reply. */
  static readonly createRetryRun = (
    failed: FailedRun,
    minted: Minted<typeof QueuedRun>,
  ): QueuedRun =>
    new QueuedRun({
      ...minted,
      ...Struct.pick(failed, ['chatId', 'userId', 'userMessageId']),
      status: 'queued',
    })

  static readonly moveToStarted = (queued: QueuedRun): StartedRun =>
    new StartedRun({ ...queued, status: 'started' })

  /** Ends a started Run with the reply `assistantMessageId` names, at its `usage`. */
  static readonly moveToCompleted = (
    started: StartedRun,
    reply: { readonly assistantMessageId: MessageId; readonly usage: RunUsage },
  ): CompletedRun => new CompletedRun({ ...started, ...reply, status: 'completed' })

  /** Ends an active Run with the full text of `cause`, its nested causes included. */
  static readonly moveToFailed = (active: ActiveRun, cause: Cause.Cause<unknown>): FailedRun =>
    new FailedRun({ ...active, failure: { cause: Cause.pretty(cause) }, status: 'failed' })
}
