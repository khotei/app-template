import { activeRunStatuses, Run } from '#chat/domain/run/run.model'

/** Which Runs a reply may take up, their user may cancel and a retry may follow. */
export class RunPolicy {
  /** A Run still in flight. */
  static readonly isActive = Run.isAnyOf(activeRunStatuses)

  /** A Run that failed to reply; one its user cancelled is not retried. */
  static readonly isRetryable = Run.isAnyOf(['failed'])
}
