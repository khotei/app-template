import { Predicate, Schema } from 'effect'

import { activeRunStatuses, RunStatus } from '#chat/domain/run/run.model'

/** What a Run's status says of it, for any shape that holds the status. */
export class RunState {
  static readonly isActive = Predicate.Struct({
    status: Schema.is(RunStatus.pick(activeRunStatuses)),
  })

  /** A Run past `queued` that has not ended. */
  static readonly isStarted = Predicate.Struct({
    status: Schema.is(RunStatus.pick(['generating'])),
  })

  static readonly isFailed = Predicate.Struct({ status: Schema.is(RunStatus.pick(['failed'])) })
}
