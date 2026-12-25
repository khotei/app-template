import { DateTime, Duration, Option } from 'effect'

import { LlmUsagePeriod } from '#usage/domain/llm-usage-period/llm-usage-period.model'

/** What a period's start says of the period open at a time. */
export class LlmUsagePeriodState {
  static readonly duration = Duration.hours(24)

  /** 24 hours before `now`: a period started after it is still open at `now`. */
  static readonly buildOpenFrom = (now: DateTime.Utc): DateTime.Utc =>
    DateTime.subtractDuration(now, LlmUsagePeriodState.duration)

  /**
   * The period started at `openStartedAt` while it is open at `now`, its end excluded, else a new
   * one starting at `now`.
   */
  static readonly buildCurrent = (
    openStartedAt: Option.Option<DateTime.Utc>,
    now: DateTime.Utc,
  ): LlmUsagePeriod => {
    const startedAt = openStartedAt.pipe(
      Option.filter((started) =>
        DateTime.isGreaterThan(started, LlmUsagePeriodState.buildOpenFrom(now)),
      ),
      Option.getOrElse(() => now),
    )
    return new LlmUsagePeriod({
      endsAt: DateTime.addDuration(startedAt, LlmUsagePeriodState.duration),
      startedAt,
    })
  }
}
