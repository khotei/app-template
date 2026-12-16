import { assert, describe, it } from '@effect/vitest'
import { Effect, Option, Struct } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunPolicy } from '#chat/domain/run/run-policy'
import { RunNotRetryableError, RunStartedError, type RunStatus } from '#chat/domain/run.model'
import { RunId } from '#chat/domain/run.util'
import { RunLimit, RunLimitReachedError } from '#chat/domain/run-limit.model'

const id = RunId.make('0192d4e0-7b3a-7c00-8000-000000000001')

const newestAt = (status: RunStatus) => Option.some({ status })

const userId = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

const limit = RunLimit.make(10)

describe('RunPolicy.ensureUnstarted', () => {
  it.effect('returns a queued Run', () =>
    Effect.gen(function* () {
      const queued = { id, status: 'queued' } as const

      assert.strictEqual(yield* RunPolicy.ensureUnstarted(queued), queued)
    }),
  )

  it.effect('refuses a generating Run with RunStartedError, naming the Run', () =>
    Effect.gen(function* () {
      const error = yield* RunPolicy.ensureUnstarted({ id, status: 'generating' }).pipe(Effect.flip)

      assert.instanceOf(error, RunStartedError)
      assert.deepStrictEqual(Struct.pick(error, ['id']), { id })
    }),
  )
})

describe('RunPolicy.ensureRetryable', () => {
  it.effect('returns a failed newest Run', () =>
    Effect.gen(function* () {
      const failed = { status: 'failed' } as const

      const newest = yield* RunPolicy.ensureRetryable(Option.some(failed))

      assert.strictEqual(newest, failed)
    }),
  )

  it.effect.each([
    { name: 'no Run', newest: Option.none() },
    { name: 'a done Run', newest: newestAt('done') },
    { name: 'a queued Run', newest: newestAt('queued') },
  ])('refuses $name with RunNotRetryableError', ({ newest }) =>
    Effect.gen(function* () {
      const error = yield* RunPolicy.ensureRetryable(newest).pipe(Effect.flip)

      assertSchemaEquals(RunNotRetryableError, error, new RunNotRetryableError())
    }),
  )
})

describe('RunPolicy.ensureBelowLimit', () => {
  it.effect('passes a user with fewer active Runs than the limit', () =>
    Effect.gen(function* () {
      yield* RunPolicy.ensureBelowLimit(9, { userId, limit })
    }),
  )

  it.effect.each([
    { name: 'as many active Runs as the limit', active: 10 },
    { name: 'more', active: 11 },
  ])('refuses a user with $name with RunLimitReachedError, naming the user', ({ active }) =>
    Effect.gen(function* () {
      const error = yield* RunPolicy.ensureBelowLimit(active, { userId, limit }).pipe(Effect.flip)

      assertSchemaEquals(RunLimitReachedError, error, new RunLimitReachedError({ userId }))
    }),
  )
})
