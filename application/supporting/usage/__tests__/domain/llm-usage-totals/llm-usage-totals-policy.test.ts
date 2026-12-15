import { describe, it } from '@effect/vitest'
import { DateTime, Effect } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { LlmUsageLimit, LlmUsageLimitReachedError } from '#usage/domain/llm-usage-limit.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals/llm-usage-totals-policy'

/** One dollar, in nanousd. */
const limit = LlmUsageLimit.make(1_000_000_000)

const period = { endsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z') }

describe('LlmUsageTotalsPolicy.ensureBelow', () => {
  it.effect('passes a spend under the limit', () =>
    Effect.gen(function* () {
      yield* LlmUsageTotalsPolicy.ensureBelow({ costNanousd: 990_000_000 }, { limit, period })
    }),
  )

  it.effect.each([
    { name: 'a spend at the limit', costNanousd: 1_000_000_000 },
    { name: 'a spend past it', costNanousd: 1_020_000_000 },
  ])(
    "fails $name with LlmUsageLimitReachedError, renewing at the period's end",
    ({ costNanousd }) =>
      Effect.gen(function* () {
        const error = yield* LlmUsageTotalsPolicy.ensureBelow(
          { costNanousd },
          { limit, period },
        ).pipe(Effect.flip)

        assertSchemaEquals(
          LlmUsageLimitReachedError,
          error,
          new LlmUsageLimitReachedError({ renewsAt: period.endsAt }),
        )
      }),
  )
})
