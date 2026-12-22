import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Option, Ref } from 'effect'
import { HttpClient } from 'effect/http'

import { owner } from '@app-template/application/chat/testing'
import { IdentityUnknownError } from '@app-template/application/identity/domain'
import { LlmUsageLimit, UserLlmUsage } from '@app-template/application/usage/domain'
import type { UserId } from '@app-template/application/user/domain'

import { layerApiTest, ownerCookie, signedIn } from '#testing/api.test-layer'

const period = {
  endsAt: DateTime.makeUnsafe('2026-12-17T09:14:03.120Z'),
  startedAt: DateTime.makeUnsafe('2026-12-16T09:14:03.120Z'),
}

/** The totals of six calls costing $0.0632. */
const totals = {
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  calls: 6,
  costNanousd: 63_200_000,
  inputTokens: 5_120,
  outputTokens: 2_400,
}

const wirePeriod = {
  endsAt: '2026-12-17T09:14:03.120Z',
  startedAt: '2026-12-16T09:14:03.120Z',
}

const wireTotals = {
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  calls: 6,
  inputTokens: 5_120,
  outputTokens: 2_400,
}

describe('usage', () => {
  it.effect.each([
    {
      name: 'its spend capped at its limit, in dollars',
      usage: new UserLlmUsage({
        limit: Option.some(LlmUsageLimit.make(50_000_000)),
        period,
        spentNanousd: 50_000_000,
        totals,
      }),
      wire: { limitUsd: '0.05', period: wirePeriod, spentUsd: '0.05', totals: wireTotals },
    },
    {
      name: 'its whole spend and a null limit while the limit is off',
      usage: new UserLlmUsage({ limit: Option.none(), period, spentNanousd: 63_200_000, totals }),
      wire: { limitUsd: null, period: wirePeriod, spentUsd: '0.0632', totals: wireTotals },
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
            calculator: {
              getCurrent: (userId) =>
                Ref.update(userIds, (all) => Arr.append(all, userId)).pipe(Effect.as(usage)),
            },
            identity: signedIn,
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
