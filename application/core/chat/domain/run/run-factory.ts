import { Cause, Data } from 'effect'

import type { UserMessage } from '#chat/domain/message/message.model'
import type { MessageId } from '#chat/domain/message/message.util'
import {
  ActiveRun,
  CompletedRun,
  FailedRun,
  type QueuedRun,
  type RunFields,
  RunStartedError,
  type RunUsage,
  StartedRun,
} from '#chat/domain/run/run.model'

/**
 * What a reply makes of the active Run it found: a queued Run starts; a started one was left by a
 * worker that stopped, so it fails as read. Each holds the Run as read, `from`, whose id and status
 * guard the write, and the next variant that write stores, `to`.
 */
export type RunStartOutcome = Data.TaggedEnum<{
  Abandoned: { readonly error: RunStartedError; readonly from: StartedRun; readonly to: FailedRun }
  Started: { readonly from: QueuedRun; readonly to: StartedRun }
}>
export const RunStartOutcome = Data.taggedEnum<RunStartOutcome>()

/**
 * Each Run's next variant from the one it was read as, named for the arrow it draws, and the
 * outcome of a reply's start.
 */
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

  /** Makes the next variant of either outcome, so its caller only writes. */
  static readonly buildStartOutcome = (active: ActiveRun): RunStartOutcome =>
    ActiveRun.match(active, {
      queued: (queued) => RunStartOutcome.Started({ from: queued, to: RunFactory.start(queued) }),
      started: (started) => {
        const error = new RunStartedError({ id: started.id })
        return RunStartOutcome.Abandoned({
          error,
          from: started,
          to: RunFactory.fail(started, Cause.fail(error)),
        })
      },
    })
}
