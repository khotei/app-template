import { activeRunStatuses, Run } from '#chat/domain/run/run.model'

/** Which Runs a reply may take up and a retry may follow. */
export class RunPolicy {
  /** A Run still in flight. */
  static readonly isActive = Run.isAnyOf(activeRunStatuses)

  /** A Run that left its user message with no reply. */
  static readonly isRetryable = Run.isAnyOf(['failed'])
}
