import { Effect } from 'effect'

import * as SQS from '@alchemy.run/aws/SQS'

import type { QueueClass } from '@app-template/packages/aws/queue'

import { EffectClass } from '#runtime/common/effect-class'
import { ResourceName } from '#runtime/common/resource-name'

/**
 * The template of `queue`'s SQS queue with its dead-letter queue, by its class's name and
 * delivery: `yield* SQSQueue(queue)` declares the dead-letter queue
 * (`ResourceName.buildDeadLetter`) and the queue, which hands a message to it once delivered
 * `maxReceiveCount` times unacknowledged, and returns the queue.
 *
 * Every site that declares a queue calls this one function, as Alchemy keeps the props of a
 * logical id's first declaration and passes over a later one's without a word
 * (`repos/alchemy/packages/alchemy/src/Resource.ts:515`).
 */
export const SQSQueue = ({ queueName, visibilityTimeout, maxReceiveCount }: QueueClass) => {
  const queue = Effect.gen(function* () {
    const deadLetter = yield* SQS.Queue(ResourceName.buildDeadLetter(queueName), {})
    return yield* SQS.Queue(queueName, {
      visibilityTimeout,
      redrivePolicy: { deadLetterTargetArn: deadLetter.queueArn, maxReceiveCount },
    })
  })

  return EffectClass(`SQSQueue<${queueName}>`, queue, {})
}
