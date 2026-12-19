import { assert, it } from '@effect/vitest'

import { RunState } from '#chat/domain/run/run-state'

it.each([
  { active: true, failed: false, started: false, status: 'queued' },
  { active: true, failed: false, started: true, status: 'generating' },
  { active: false, failed: false, started: false, status: 'done' },
  { active: false, failed: true, started: false, status: 'failed' },
] as const)(
  'a $status Run is active: $active, started: $started, failed: $failed',
  ({ status, active, started, failed }) => {
    assert.strictEqual(RunState.isActive({ status }), active)
    assert.strictEqual(RunState.isStarted({ status }), started)
    assert.strictEqual(RunState.isFailed({ status }), failed)
  },
)
