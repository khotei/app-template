import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Ref } from 'effect'
import { HttpClient } from 'effect/http'

import { owner } from '@app-template/application/chat/testing'
import { IdentityUnknownError } from '@app-template/application/identity/domain'
import { LlmUsageLimit, UserLlmUsage } from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'

import { layerApiTest, ownerCookie, signedIn } from '#testing/api.test-layer'

const period = {
  startedAt: DateTime.makeUnsafe('2026-12-16T09:14:03.120Z'),
  endsAt: DateTime.makeUnsafe('2026-12-17T09:14:03.120Z'),
}

/** The totals of six calls costing $0.0632. */
const totals = {
  calls: 6,
  inputTokens: 5_120,
  outputTokens: 2_400,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costNanousd: 63_200_000,
}

const wirePeriod = {
  startedAt: '2026-12-16T09:14:03.120Z',
  endsAt: '2026-12-17T09:14:03.120Z',
}

const wireTotals = {
  calls: 6,
  inputTokens: 5_120,
  outputTokens: 2_400,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
}

describe('usage', () => {
  it.effect.each([
    {
      name: 'its spend capped at its limit, in dollars',
      usage: new UserLlmUsage({
        period,
        totals,
        spentNanousd: 50_000_000,
        limit: Option.some(LlmUsageLimit.make(50_000_000)),
      }),
      wire: { period: wirePeriod, totals: wireTotals, spentUsd: '0.05', limitUsd: '0.05' },
    },
    {
      name: 'its whole spend and a null limit while the limit is off',
      usage: new UserLlmUsage({ period, totals, spentNanousd: 63_200_000, limit: Option.none() }),
      wire: { period: wirePeriod, totals: wireTotals, spentUsd: '0.0632', limitUsd: null },
    },
  ])("GET /usage is 200 with the user's usage, $name", ({ usage, wire }) => {
    const userIds = Ref.makeUnsafe<ReadonlyArray<UserId>>([])
    return Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get('/usage')

      assert.strictEqual(response.status, 200)
      assert.deepStrictEqual(yield* response.json, wire)
      assert.deepStrictEqual(yield* Ref.get(userIds), [owner])
    }).pipe(
      Effect.provide(
        layerApiTest(
          {
            identity: signedIn,
            calculator: {
              getCurrent: (userId) =>
                Ref.update(userIds, (all) => Arr.append(all, userId)).pipe(Effect.as(usage)),
            },
          },
          ownerCookie,
        ),
      ),
    )
  })

  it.effect('GET /usage without a cookie is 401 IdentityUnknownError', () =>
    Effect.gen(function* () {
      const http = yield* HttpClient.HttpClient

      const response = yield* http.get('/usage')

      assert.strictEqual(response.status, 401)
      assert.deepStrictEqual(yield* response.json, { _tag: 'IdentityUnknownError' })
    }).pipe(
      Effect.provide(
        layerApiTest({ identity: { authenticate: () => Effect.fail(new IdentityUnknownError()) } }),
      ),
    ),
  )
})
