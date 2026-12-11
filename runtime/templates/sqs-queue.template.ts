import * as SQS from '@alchemy.run/aws/SQS'
import { Effect } from 'effect'

import type { QueueDelivery } from '@app-template/packages/aws/queue'

import { EffectClass } from '#runtime/common/effect-class'
import { ResourceName } from '#runtime/common/resource-name'

/**
 * The template of an SQS queue with its dead-letter queue, an instance declared as
 * `class <Name>Queue extends SQSQueue(id, delivery) {}` (`EffectClass`):
 * `yield* <Name>Queue` declares the dead-letter queue (`ResourceName.buildDeadLetter`) and the
 * queue, which hands a message to it once delivered `maxReceiveCount` times unacknowledged, and
 * returns the queue. Its static keeps the delivery, which the queue's consumer sets its timeout
 * under.
 */
export const SQSQueue = <const Id extends string>(id: Id, delivery: QueueDelivery) => {
  const queue = Effect.gen(function* () {
    const deadLetter = yield* SQS.Queue(ResourceName.buildDeadLetter(id), {})
    return yield* SQS.Queue(id, {
      visibilityTimeout: delivery.visibilityTimeout,
      redrivePolicy: {
        deadLetterTargetArn: deadLetter.queueArn,
        maxReceiveCount: delivery.maxReceiveCount,
      },
    })
  })

  return EffectClass(`SQSQueue<${id}>`, queue, { delivery })
}
