import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { ApiFailurePolicy } from '#headless/api-failure/logic/api-failure.logic'

describe('ApiFailurePolicy', () => {
  describe('isLost', () => {
    it.each<{ expected: boolean; name: string; status: Option.Option<number> }>([
      { expected: true, name: 'an api not reached', status: Option.none() },
      { expected: true, name: 'a 500', status: Option.some(500) },
      { expected: false, name: 'a 499', status: Option.some(499) },
    ])('is $expected at $name', ({ expected, status }) => {
      assert.strictEqual(ApiFailurePolicy.isLost({ status }), expected)
    })
  })

  describe('isUserUnknown', () => {
    it.each<{ expected: boolean; name: string; status: Option.Option<number> }>([
      { expected: true, name: 'a 401', status: Option.some(401) },
      { expected: false, name: 'a 403', status: Option.some(403) },
      { expected: false, name: 'an api not reached', status: Option.none() },
    ])('is $expected at $name', ({ expected, status }) => {
      assert.strictEqual(ApiFailurePolicy.isUserUnknown({ status }), expected)
    })
  })
})
