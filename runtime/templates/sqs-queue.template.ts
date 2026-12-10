import * as SQS from '@alchemy.run/aws/SQS'
import { Array as Arr, type Duration, Effect, Record } from 'effect'

import { EffectClass } from '#runtime/common/effect-class'
import { ResourceName } from '#runtime/common/resource-name'

/** How a queue delivers a message it holds, as a message's class declares it beside its name. */
export interface QueueDelivery {
  /** How many times a message is delivered unacknowledged before its dead-letter queue takes it. */
  readonly maxReceiveCount: number
  /** How long a delivered message stays hidden before the queue delivers it again. */
  readonly visibilityTimeout: Duration.Duration
}

/**
 * The template of an SQS queue with its dead-letter queue, an instance declared as
 * `class <Name>Queue extends SQSQueue(id, delivery) {}` (`EffectClass`):
 * `yield* <Name>Queue` declares the dead-letter queue (`ResourceName.buildDeadLetter`) and the
 * queue, which hands a message to it once delivered `maxReceiveCount` times unacknowledged, and
 * returns the queue. Its static keeps the delivery, which the queue's consumer sets its timeout
 * under. A module's queues are derived from its messages' classes (`SQSQueue.fromMessages`).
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

/**
 * The queue of each message class `messages` lists, by the queue's name, each declared with the
 * delivery its class holds: a module's messages' queues, declared once, as
 * `export const <Module>MessageQueues = SQSQueue.fromMessages(<Module>Messages)`.
 */
SQSQueue.fromMessages = <const Name extends string>(
  messages: ReadonlyArray<{ readonly queue: QueueDelivery & { readonly name: Name } }>,
) => Record.fromEntries(Arr.map(messages, ({ queue }) => [queue.name, SQSQueue(queue.name, queue)]))
