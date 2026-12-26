import { Cause, Struct } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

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
 * Runs, one function each: `create…` makes a new one, handed what `generateFields` generates;
 * `moveTo…` makes the next variant of the one it is given. It checks nothing and stores nothing.
 */
export class RunFactory {
  /** The id and times of a new Run, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(QueuedRun)

  /** The first Run of a user message. */
  static readonly createFirstRun = (
    message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>,
    generated: Pick<QueuedRun, 'createdAt' | 'id' | 'updatedAt'>,
  ): QueuedRun =>
    new QueuedRun({
      ...generated,
      ...Struct.pick(message, ['chatId', 'userId']),
      status: 'queued',
      userMessageId: message.id,
    })

  /** The next Run of the user message `failed` left with no reply. */
  static readonly createRetryRun = (
    failed: FailedRun,
    generated: Pick<QueuedRun, 'createdAt' | 'id' | 'updatedAt'>,
  ): QueuedRun =>
    new QueuedRun({
      ...generated,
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
