import { AppQueues } from '@app-template/application/queues'

import { SQSQueue } from '#runtime/templates/sqs-queue.template'

/**
 * The SQS queue of each queue of `AppQueues`, by its name, with its dead-letter queue: the stack
 * creates them in every shape, the api's Lambda binds its sends to them, the processes get their
 * URLs. Derived from the list, so a new queue needs no line here.
 */
export const AppQueueResources = AppQueues.map((queue) => SQSQueue(queue))
