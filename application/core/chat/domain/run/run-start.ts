import { Data } from 'effect'

import type {
  ActiveRun,
  FailedRun,
  QueuedRun,
  RunStartedError,
  StartedRun,
} from '#chat/domain/run/run.model'

/**
 * What a reply makes of the active Run it found, as the move its write stores: a queued Run
 * starts; a started one was left by a worker that stopped, so it fails as read.
 */
export type RunStartOutcome = Data.TaggedEnum<{
  Abandoned: { readonly error: RunStartedError; readonly from: StartedRun; readonly to: FailedRun }
  Started: { readonly from: QueuedRun; readonly to: StartedRun }
}>
export const RunStartOutcome = Data.taggedEnum<RunStartOutcome>()

/** A worker's start of the active Run it read. */
export class RunStart {
  static readonly decide = (run: ActiveRun): RunStartOutcome => {
    throw new Error('todo', { cause: [run] })
  }
}
