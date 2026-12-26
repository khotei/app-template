import { assert, describe, it } from '@effect/vitest'

import { RunState } from '#ui-learning/api/run-state'

describe('RunState.isActive', () => {
  it.each([
    { expected: true, name: 'a Run a moment before its end', now: 999 },
    { expected: false, name: 'a Run at its end', now: 1000 },
  ])('answers $expected for $name', ({ expected, now }) => {
    assert.strictEqual(RunState.isActive({ endsAt: 1000 }, now), expected)
  })
})
