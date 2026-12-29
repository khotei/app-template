import { assert, describe, it } from '@effect/vitest'
import { Duration } from 'effect'

import { RunState } from '#chat/domain/run/run-state'
import { MessageRetriedQueue, UserMessageCreatedQueue } from '#chat/infra/queues/chat.queues'

describe('RunState.duration', () => {
  it.each([{ queue: UserMessageCreatedQueue }, { queue: MessageRetriedQueue }])(
    'is longer than a message of $queue.queueName waits for its next delivery',
    ({ queue }) => {
      assert.isTrue(Duration.isGreaterThan(RunState.duration, queue.visibilityTimeout))
    },
  )
})
