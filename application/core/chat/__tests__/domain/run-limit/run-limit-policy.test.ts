import { assert, describe, it } from '@effect/vitest'
import { Result } from 'effect'

import { UserId } from '@app-template/application/user/domain'
import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunLimitPolicy } from '#chat/domain/run-limit/run-limit-policy'
import { RunLimit, RunLimitReachedError } from '#chat/domain/run-limit/run-limit.model'

const userId = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

const limit = RunLimit.make(10)

describe('RunLimitPolicy.ensureBelowLimit', () => {
  it('passes a user with fewer active Runs than the limit', () => {
    assert.isTrue(Result.isSuccess(RunLimitPolicy.ensureBelowLimit(9, { limit, userId })))
  })

  it.each([
    { active: 10, name: 'as many active Runs as the limit' },
    { active: 11, name: 'more' },
  ])('refuses a user with $name with RunLimitReachedError, naming the user', ({ active }) => {
    const refused = RunLimitPolicy.ensureBelowLimit(active, { limit, userId })

    assertSchemaEquals(
      RunLimitReachedError,
      Result.merge(refused),
      new RunLimitReachedError({ userId }),
    )
  })
})
