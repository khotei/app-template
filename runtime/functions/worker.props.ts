import { Duration } from 'effect'

/**
 * The worker Lambda's limits: an invocation is interrupted at `timeout`, and a failed reply's tail
 * runs in the margin; its queue's visibility (`workerQueueDelivery`) holds a message past both.
 */
export const workerFunctionProps = {
  functionUrl: false,
  memorySize: 256,
  timeout: Duration.minutes(14),
  timeoutMargin: Duration.seconds(10),
} as const

/**
 * How the worker's queue delivers a message: again once its visibility has passed, and to the
 * dead-letter queue once delivered `maxReceiveCount` times unacknowledged. The visibility is
 * Lambda's ceiling, above the worker's timeout and its margin: a message still handled past it is
 * delivered again, and its redelivery fails the reply.
 */
export const workerQueueDelivery = {
  maxReceiveCount: 3,
  visibilityTimeout: Duration.minutes(15),
} as const
