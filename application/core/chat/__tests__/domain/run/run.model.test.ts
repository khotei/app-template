import { assert, describe, it } from '@effect/vitest'
import { Arbitrary, Effect, Option } from 'effect'

import { activeRunStatuses as indexedRunStatuses, runStatuses } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'
import { encodeRow } from '@app-template/packages/testing'

import { activeRunStatuses, Run } from '#chat/domain/run/run.model'

describe('Run', () => {
  it.effect.prop(
    'decodes the row a read finds back into the Run of its status',
    { value: Arbitrary.schema(Run) },
    ({ value }) =>
      Effect.gen(function* () {
        const decoded = yield* encodeRow(Run)(value)().pipe(
          Effect.flatMap((row) => SchemaRowCodec.decodeUnknownOne(Run)(row)),
        )

        assert.deepStrictEqual(decoded, Option.some(value))
      }),
    { fails: true },
  )
})

describe('Run.discriminants', () => {
  it('names the statuses the runs table holds', () => {
    assert.deepStrictEqual(Run.discriminants, runStatuses)
  })
})

describe('activeRunStatuses', () => {
  it('names the statuses the index of active Runs holds', () => {
    assert.deepStrictEqual(activeRunStatuses, indexedRunStatuses)
  })
})
