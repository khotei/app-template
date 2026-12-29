import { assert, describe, it } from '@effect/vitest'

import { MessagePolicy } from '#chat/domain/message/message-policy'
import type { RunStatus } from '#chat/domain/run/run.model'
import { firstMessageAt, sureMessage } from '#testing/chat/chat.test-fixture'

describe('MessagePolicy.hasActiveRun', () => {
  it.each<{ readonly active: boolean; readonly status: RunStatus }>([
    { active: true, status: 'queued' },
    { active: true, status: 'started' },
    { active: false, status: 'cancelled' },
    { active: false, status: 'completed' },
    { active: false, status: 'failed' },
  ])('is $active of a message whose Run is $status, a reply beside it', ({ active, status }) => {
    assert.strictEqual(MessagePolicy.hasActiveRun([sureMessage, firstMessageAt(status)]), active)
  })

  it('is false of no messages', () => {
    assert.isFalse(MessagePolicy.hasActiveRun([]))
  })
})
