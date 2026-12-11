import { ChatQueueGroup } from '@app-template/application/chat/queue-messages'
import { MessageQueue } from '@app-template/packages/aws/queue'

/**
 * Every module's queue messages, each on its own queue, by its group: the one list the stack
 * derives the queues, their URLs and the worker's Lambdas from, and whose groups' handlers the
 * worker's poll requires. A module's group joins it here.
 */
export const AppQueueMessages = MessageQueue.contract([ChatQueueGroup])
