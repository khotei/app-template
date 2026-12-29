import { Cause, DateTime, Effect, Struct, type Types } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import { MessageFactory } from '#chat/domain/message/message-factory'
import type { MessageId } from '#chat/domain/message/message.util'
import {
  type ActiveRun,
  CancelledRun,
  CompletedRun,
  FailedRun,
  QueuedRun,
  type Run,
  type RunUsage,
  StartedRun,
} from '#chat/domain/run/run.model'

/**
 * Runs, one function each: `build…` makes a new one, generating the ids and times it is not given;
 * `moveTo…` makes the next variant of the one it is given. It checks nothing and stores nothing.
 */
export class RunFactory {
  /** The id and times of a new Run, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(QueuedRun)

  /** A new Run in a chat, of the user message `userMessageId` names, a new one's id if not given. */
  static readonly buildQueuedRun = Effect.fnUntraced(function* (
    fields: Types.Simplify<
      Partial<Pick<QueuedRun, 'createdAt' | 'id' | 'updatedAt' | 'userMessageId'>> &
        Pick<QueuedRun, 'chatId' | 'userId'>
    >,
  ): Effect.fn.Return<QueuedRun> {
    const { id: userMessageId } = yield* MessageFactory.generateFields
    const generated = yield* RunFactory.generateFields
    return new QueuedRun({ userMessageId, ...generated, ...fields, status: 'queued' })
  })

  /**
   * The next Run of the chat of `newest`, a new user message's if not given one, dated `now`, or
   * just after `newest` was made and last written where that is no earlier, as by a host whose
   * clock is ahead. The chat's newest Run, by that date, is the one an ask or a retry is allowed
   * by, so an older date would hide an active Run, and a completed Run's last write is no earlier
   * than its reply, which the next question follows.
   */
  static readonly buildNextRun = (
    newest: Run,
    {
      now,
      ...fields
    }: Types.Simplify<Partial<Pick<QueuedRun, 'userMessageId'>> & { readonly now: DateTime.Utc }>,
  ): Effect.Effect<QueuedRun> => {
    const lastWrite = DateTime.max(newest.createdAt, newest.updatedAt)
    return RunFactory.buildQueuedRun({
      ...Struct.pick(newest, ['chatId', 'userId']),
      ...fields,
      createdAt: DateTime.max(now, DateTime.addDuration(lastWrite, '1 millis')),
    })
  }

  /** The next Run of the user message `failed` left with no reply. */
  static readonly buildRetryRun = (
    failed: FailedRun,
    now: DateTime.Utc,
  ): Effect.Effect<QueuedRun> =>
    RunFactory.buildNextRun(failed, { now, userMessageId: failed.userMessageId })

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

  /** Ends an active Run on its user's word. */
  static readonly moveToCancelled = (active: ActiveRun): CancelledRun =>
    new CancelledRun({ ...active, status: 'cancelled' })
}
