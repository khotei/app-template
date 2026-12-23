import { Cause } from 'effect'

import type { UserMessage } from '#chat/domain/message/message.model'
import type { MessageId } from '#chat/domain/message/message.util'
import {
  type ActiveRun,
  CompletedRun,
  FailedRun,
  type QueuedRun,
  type RunFields,
  type RunUsage,
  StartedRun,
} from '#chat/domain/run/run.model'

/** Each Run's next variant from the one it was read as, named for the arrow it draws. */
export class RunFactory {
  /** The first Run of a user message. */
  static readonly queue = (
    message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>,
  ): RunFields<'queued'> => ({
    chatId: message.chatId,
    status: 'queued',
    userId: message.userId,
    userMessageId: message.id,
  })

  static readonly start = (queued: QueuedRun): StartedRun =>
    new StartedRun({ ...queued, status: 'started' })

  /** Ends a started Run with the reply `assistantMessageId` names, at its `usage`. */
  static readonly complete = (
    started: StartedRun,
    reply: { readonly assistantMessageId: MessageId; readonly usage: RunUsage },
  ): CompletedRun => new CompletedRun({ ...started, ...reply, status: 'completed' })

  /** Ends an active Run with the full text of `cause`, its nested causes included. */
  static readonly fail = (active: ActiveRun, cause: Cause.Cause<unknown>): FailedRun =>
    new FailedRun({ ...active, failure: { cause: Cause.pretty(cause) }, status: 'failed' })
}
