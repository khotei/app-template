import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { LlmUsageLimitFromUsd } from '#usage/domain/llm-usage-limit/llm-usage-limit.model'

describe('LlmUsageLimitFromUsd', () => {
  it.effect('decodes dollars as whole nanousd', () =>
    Effect.gen(function* () {
      const limit = yield* Schema.decodeUnknownEffect(LlmUsageLimitFromUsd)('0.05')

      assert.strictEqual(limit, 50_000_000)
    }),
  )

  it.effect('takes one nanousd, the least a limit allows', () =>
    Effect.gen(function* () {
      const limit = yield* Schema.decodeUnknownEffect(LlmUsageLimitFromUsd)('0.000000001')

      assert.strictEqual(limit, 1)
    }),
  )

  it.effect.each([
    { message: 'Expected a value greater than 0', name: 'zero', usd: '0' },
    { message: 'Expected an integer', name: 'a price finer than a nanousd', usd: '0.0000000001' },
  ])('refuses $name with a SchemaError', ({ usd, message }) =>
    Effect.gen(function* () {
      const error = yield* Schema.decodeUnknownEffect(LlmUsageLimitFromUsd)(usd).pipe(Effect.flip)

      assert.instanceOf(error, Schema.SchemaError)
      assert.strictEqual(error.message, message)
    }),
  )
})
