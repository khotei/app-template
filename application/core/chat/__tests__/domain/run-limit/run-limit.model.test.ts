import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { RunLimit } from '#chat/domain/run-limit/run-limit.model'

describe('RunLimit', () => {
  it.effect('takes one Run, the least a limit allows', () =>
    Effect.gen(function* () {
      const limit = yield* Schema.decodeUnknownEffect(RunLimit)(1)

      assert.strictEqual(limit, 1)
    }),
  )

  it.effect.each([
    { count: 0, message: 'Expected a value greater than 0', name: 'zero' },
    { count: 2.5, message: 'Expected an integer', name: 'a count that is no whole number' },
  ])('refuses $name with a SchemaError', ({ count, message }) =>
    Effect.gen(function* () {
      const error = yield* Schema.decodeUnknownEffect(RunLimit)(count).pipe(Effect.flip)

      assert.instanceOf(error, Schema.SchemaError)
      assert.strictEqual(error.message, message)
    }),
  )
})
