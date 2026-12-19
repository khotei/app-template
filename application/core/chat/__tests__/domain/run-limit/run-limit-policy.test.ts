import { describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunLimitPolicy } from '#chat/domain/run-limit/run-limit-policy'
import { RunLimit, RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'

const userId = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

const limit = RunLimit.make(10)

describe('RunLimitPolicy.ensureBelow', () => {
  it.effect('passes a user with fewer active Runs than the limit', () =>
    Effect.gen(function* () {
      yield* RunLimitPolicy.ensureBelow(9, { userId, limit })
    }),
  )

  it.effect.each([
    { name: 'as many active Runs as the limit', active: 10 },
    { name: 'more', active: 11 },
  ])('refuses a user with $name with RunLimitReachedError, naming the user', ({ active }) =>
    Effect.gen(function* () {
      const error = yield* RunLimitPolicy.ensureBelow(active, { userId, limit }).pipe(Effect.flip)

      assertSchemaEquals(RunLimitReachedError, error, new RunLimitReachedError({ userId }))
    }),
  )
})
