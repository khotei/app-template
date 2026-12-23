import { Cause, Struct, type Types } from 'effect'

import type { UserMessage } from '#chat/domain/message/message.model'
import type { MessageId } from '#chat/domain/message/message.util'
import {
  type ActiveRun,
  CompletedRun,
  FailedRun,
  type QueuedRun,
  type Run,
  type RunUsage,
  StartedRun,
} from '#chat/domain/run/run.model'

/**
 * What a new Run of the status `S` is made of: its variant's insert fields but those minted
 * there, its status a literal, so the insert answers that variant.
 */
export type RunFields<S extends Run['status'] = Run['status']> = {
  readonly [K in S]: Types.Simplify<
    Omit<
      (typeof Run.cases)[K]['insert']['~type.make.in'],
      'createdAt' | 'id' | 'status' | 'updatedAt'
    > &
      Pick<(typeof Run.cases)[K]['Type'], 'status'>
  >
}[S]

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

  /** A new Run of the user message a failed Run answered. */
  static readonly retry = (failed: FailedRun): RunFields<'queued'> => ({
    ...Struct.pick(failed, ['chatId', 'userId', 'userMessageId']),
    status: 'queued',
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
