import { assert, describe, it } from '@effect/vitest'
import { Arbitrary, Effect, Option } from 'effect'

import { RowCodec } from '@app-template/packages/schema'
import { encodeRow } from '@app-template/packages/testing'

import { Run, RunNotFoundError, RunStartedError } from '#chat/domain/run/run.model'
import { queuedRun } from '#testing/chat/chat.test-fixture'

describe('Run', () => {
  it('holds a value for each of its fields', () => {
    assert.sameMembers(Object.keys(queuedRun), Object.keys(Run.fields))
  })

  it.effect.prop(
    'decodes the row a read finds back into the Run',
    { value: Arbitrary.schema(Run) },
    ({ value }) =>
      Effect.gen(function* () {
        const decoded = yield* encodeRow(Run)(value)().pipe(
          Effect.flatMap((row) => RowCodec.decodeOne(Run)(row)),
        )

        assert.deepStrictEqual(decoded, Option.some(value))
      }),
  )

  it('refuses at compile time a status, a failure or a reply of another type on an update', () => {
    const update = RowCodec.makeUpdate(Run)
    // @ts-expect-error a status is one of a Run's
    void update({ ...queuedRun, status: 'lost' })
    // @ts-expect-error a failure is an Option of a RunFailure
    void update({ ...queuedRun, failure: 'down' })
    // @ts-expect-error a reply is an Option of a MessageId
    void update({ ...queuedRun, assistantMessageId: 'x' })
  })
})

describe('RunNotFoundError', () => {
  it.each([
    { where: { id: queuedRun.id }, message: `no Run ${queuedRun.id}` },
    {
      where: { userMessageId: queuedRun.userMessageId },
      message: `no active Run for message ${queuedRun.userMessageId}`,
    },
  ])('names its key in its message: $message', ({ where, message }) => {
    assert.strictEqual(new RunNotFoundError({ where }).message, message)
  })
})

describe('RunStartedError', () => {
  it('names the Run in its message', () => {
    assert.strictEqual(
      new RunStartedError({ id: queuedRun.id }).message,
      `Run ${queuedRun.id} was started by a worker that stopped before it ended`,
    )
  })
})
