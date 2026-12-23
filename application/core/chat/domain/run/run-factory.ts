import { Cause, Struct, type Types } from 'effect'

import type { UserMessage } from '#chat/domain/message/message.model'
import type { MessageId } from '#chat/domain/message/message.util'
import {
  type ActiveRun,
  CompletedRun,
  FailedRun,
  type QueuedRun,
  type RunUsage,
  StartedRun,
} from '#chat/domain/run/run.model'

/** What a new Run is made of: the keys its insert variant takes, its id and times minted there. */
export type QueuedRunFields = Types.Simplify<Pick<QueuedRun, 'chatId' | 'userId' | 'userMessageId'>>

/**
 * A move a write may store: the Run as read, by its id and the status the write is guarded on,
 * and the variant it becomes. A source settled, or an arrow the life cycle lacks, fails to compile.
 */
export type RunMove =
  | { readonly from: Pick<QueuedRun, 'id' | 'status'>; readonly to: FailedRun | StartedRun }
  | { readonly from: Pick<StartedRun, 'id' | 'status'>; readonly to: CompletedRun | FailedRun }

/** Each Run's next variant from the one it was read as, named for the arrow it draws. */
export class RunFactory {
  /** The first Run of a user message. */
  static readonly queue = (
    message: Pick<UserMessage, 'chatId' | 'id' | 'userId'>,
  ): QueuedRunFields => ({
    chatId: message.chatId,
    userId: message.userId,
    userMessageId: message.id,
  })

  /** A new Run of the user message a failed Run answered. */
  static readonly retry = (failed: FailedRun): QueuedRunFields =>
    Struct.pick(failed, ['chatId', 'userId', 'userMessageId'])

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
