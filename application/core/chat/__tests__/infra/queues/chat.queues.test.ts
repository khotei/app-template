import { assert, describe, it } from '@effect/vitest'
import { Duration } from 'effect'

import { RunState } from '#chat/domain/run/run-state'
import { MessageRetriedQueue, UserMessageCreatedQueue } from '#chat/infra/queues/chat.queues'

describe("a reply's queue", () => {
  it.each([
    { name: 'UserMessageCreatedQueue', queue: UserMessageCreatedQueue },
    { name: 'MessageRetriedQueue', queue: MessageRetriedQueue },
  ])('$name delivers a message again before its Run is overdue', ({ queue }) => {
    assert.isTrue(Duration.isGreaterThan(RunState.duration, queue.visibilityTimeout))
  })
})
