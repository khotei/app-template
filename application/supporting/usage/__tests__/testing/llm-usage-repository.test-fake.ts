import { Array as Arr, Effect, Ref } from 'effect'

import type { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import type { LlmUsageSumWhere } from '#usage/infra/data/llm-usage.repository'

/**
 * A recorder standing in for `LlmUsageRepository`'s sum: each sum answers `found`, and it keeps the
 * where of each, so a case sees whose usages, and from when, a service totals.
 */
export function recordLlmUsageSums(found: LlmUsageTotals) {
  const sums = Ref.makeUnsafe<ReadonlyArray<LlmUsageSumWhere>>([])
  return {
    mock: {
      sum: (where: LlmUsageSumWhere) =>
        Ref.update(sums, (all) => Arr.append(all, where)).pipe(Effect.as(found)),
    },
    sums: Ref.get(sums),
  }
}
