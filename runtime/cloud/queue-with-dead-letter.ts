import * as AWS from '@alchemy.run/aws'
import { type Duration, Effect, Effectable } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

/** How a queue delivers a message it holds. */
export interface QueueDelivery {
  /** How many times a message is delivered unacknowledged before its dead-letter queue takes it. */
  readonly maxReceiveCount: number
  /** How long a delivered message stays hidden before the queue delivers it again. */
  readonly visibilityTimeout: Duration.Duration
}

/**
 * The base class of a queue with its dead-letter queue, declared as
 * `class <Name>Queue extends QueueWithDeadLetter(id, delivery) {}`: the class is itself the queue's
 * Effect, as Alchemy's `Lambda.Function` class is, so `yield* <Name>Queue` declares the
 * dead-letter queue (`ResourceName.buildDeadLetter`) and the queue, which hands a message to it
 * once delivered `maxReceiveCount` times unacknowledged, and returns the queue. Its statics keep
 * the logical id, which names the queue in a process's settings, and the delivery, which the
 * queue's consumer sets its timeout under.
 */
export const QueueWithDeadLetter = <const Id extends string>(id: Id, delivery: QueueDelivery) => {
  const queue = Effect.gen(function* () {
    const deadLetter = yield* AWS.SQS.Queue(ResourceName.buildDeadLetter(id), {})
    return yield* AWS.SQS.Queue(id, {
      visibilityTimeout: delivery.visibilityTimeout,
      redrivePolicy: {
        deadLetterTargetArn: deadLetter.queueArn,
        maxReceiveCount: delivery.maxReceiveCount,
      },
    })
  })

  return Object.assign(
    class {},
    Effectable.Prototype<typeof queue>({
      label: `QueueWithDeadLetter<${id}>`,
      evaluate: () => queue,
    }),
    { LogicalId: id, delivery },
  )
}
