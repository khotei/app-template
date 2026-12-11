import { AppQueueMessages } from '@app-template/application/queues/messages'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { SQSQueue } from '#runtime/templates/sqs-queue.template'

/**
 * The queue of each of the app's queue messages, by its name, with its dead-letter queue: the
 * api's sends bind them, a worker Lambda each reads one, the processes get their URLs. Derived from
 * `AppQueueMessages`, so a new message or module needs no line here.
 */
export const AppQueues = MessageQueue.byQueue(AppQueueMessages, ({ queue }) =>
  SQSQueue(queue.name, queue),
)
