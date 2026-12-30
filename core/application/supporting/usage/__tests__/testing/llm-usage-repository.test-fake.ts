import { Effect } from 'effect'
import { Spy } from 'effect/testing'

import type { LlmUsageTotals } from '@app-template/domain/usage'
import { ranWith } from '@app-template/packages/testing'

import type { LlmUsageSumWhere } from '#usage/infra/data/llm-usage.repository'

/**
 * A recorder standing in for `LlmUsageRepository`'s sum: each sum answers `found`, and it keeps the
 * where of each, so a case sees whose usages, and from when, a service totals.
 */
export function recordLlmUsageSums(found: LlmUsageTotals) {
  const sum = Spy.effect((_where: LlmUsageSumWhere) => Effect.succeed(found))
  return { mock: { sum }, sums: ranWith(sum) }
}
