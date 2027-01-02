import { assert, describe, it } from '@effect/vitest'
import { Duration } from 'effect'

import { ChatPolicy } from '@app-template/domain/chat'

import { ChatInitializedQueue } from '#chat/infra/queues/chat.queues'

/** How long before its visibility ends a worker stops a handling, as the stack's Lambdas are set. */
const handlingMargin = Duration.minutes(1)

describe('ChatInitializedQueue', () => {
  it('ends its last delivery as the wait for a title ends', () => {
    const { maxReceiveCount, visibilityTimeout } = ChatInitializedQueue

    const lastDeliveryEnd = Duration.subtract(
      Duration.times(visibilityTimeout, maxReceiveCount),
      handlingMargin,
    )

    assert.strictEqual(
      Duration.toMillis(lastDeliveryEnd),
      Duration.toMillis(ChatPolicy.maxTitleWait),
    )
  })
})
