import { assert, describe, it } from '@effect/vitest'
import { Arbitrary, Effect, Option } from 'effect'

import { SchemaRowCodec } from '@app-template/packages/schema'
import { encodeRow } from '@app-template/packages/testing'

import { Run } from '#chat/domain/run/run.model'

describe('Run', () => {
  it.effect.prop(
    'decodes the row a read finds back into the Run',
    { value: Arbitrary.schema(Run) },
    ({ value }) =>
      Effect.gen(function* () {
        const decoded = yield* encodeRow(Run)(value)().pipe(
          Effect.flatMap((row) => SchemaRowCodec.decodeOne(Run)(row)),
        )

        assert.deepStrictEqual(decoded, Option.some(value))
      }),
  )
})
