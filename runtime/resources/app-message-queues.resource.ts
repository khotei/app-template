import { AppQueueMessages } from '@app-template/application/queue-messages'

import { SQSQueue } from '#runtime/templates/sqs-queue.template'

/**
 * The queue of each of the app's queue messages, by its name, with its dead-letter queue: the
 * api's sends bind them, a worker Lambda each reads one, the processes get their URLs. Derived from
 * `AppQueueMessages`, so a new message or module needs no line here.
 */
export const AppMessageQueues = SQSQueue.fromMessages(AppQueueMessages)
