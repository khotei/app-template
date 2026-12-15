import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Exit, Option, Schema } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import {
  LlmUsageLimit,
  LlmUsageLimitFromUsd,
  LlmUsageLimitReachedError,
} from '#usage/domain/llm-usage-totals.model'
import { LlmUsageTotalsPolicy } from '#usage/domain/llm-usage-totals-policy'

/** One dollar, in nanousd. */
const oneUsd = LlmUsageLimit.make(1_000_000_000)

const period = { endsAt: DateTime.makeUnsafe('2026-12-16T10:00:00.000Z') }

describe('LlmUsageTotalsPolicy.ensureBelow', () => {
  it.effect.each([
    {
      name: 'any spend under no limit',
      costNanousd: 10_000_000_000,
      limit: Option.none<LlmUsageLimit>(),
    },
    { name: 'a spend under the limit', costNanousd: 990_000_000, limit: Option.some(oneUsd) },
  ])('passes $name', ({ costNanousd, limit }) =>
    Effect.gen(function* () {
      yield* LlmUsageTotalsPolicy.ensureBelow({ costNanousd }, { limit, period })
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
          { limit: Option.some(oneUsd), period },
        ).pipe(Effect.flip)

        assertSchemaEquals(
          LlmUsageLimitReachedError,
          error,
          new LlmUsageLimitReachedError({ renewsAt: period.endsAt }),
        )
      }),
  )
})

describe('LlmUsageLimitFromUsd', () => {
  it.effect('decodes dollars as whole nanousd', () =>
    Effect.gen(function* () {
      const limit = yield* Schema.decodeUnknownEffect(LlmUsageLimitFromUsd)('0.05')

      assert.strictEqual(limit, 50_000_000)
    }),
  )

  it.effect.each([
    { name: 'zero', usd: '0' },
    { name: 'a price finer than a nanousd', usd: '0.0000000001' },
  ])('refuses $name', ({ usd }) =>
    Effect.gen(function* () {
      const exit = yield* Schema.decodeUnknownEffect(LlmUsageLimitFromUsd)(usd).pipe(Effect.exit)

      assert.isTrue(Exit.isFailure(exit))
    }),
  )
})
