import { DateTime, Duration, Option } from 'effect'

import { LlmUsagePeriod } from '#usage/domain/llm-usage-period.model'

/** What a period's start says of the period open at a time. */
export class LlmUsagePeriodState {
  static readonly duration = Duration.hours(24)

  /** The earliest start a period still open at `now` can have. */
  static readonly buildOpenFrom = (now: DateTime.Utc) =>
    DateTime.subtractDuration(now, LlmUsagePeriodState.duration)

  /** The period open at `now`, started at `openStartedAt`, else a new one starting at `now`. */
  static readonly buildCurrent = (
    openStartedAt: Option.Option<DateTime.Utc>,
    now: DateTime.Utc,
  ) => {
    const startedAt = Option.getOrElse(openStartedAt, () => now)
    return new LlmUsagePeriod({
      startedAt,
      endsAt: DateTime.addDuration(startedAt, LlmUsagePeriodState.duration),
    })
  }
}
