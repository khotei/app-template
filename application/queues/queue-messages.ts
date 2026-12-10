import { ChatQueueMessages } from '@app-template/application/chat/queue-messages'

/**
 * Every module's queue messages, each on its own queue: the one list the stack derives the queues,
 * their URLs and the worker's Lambdas from, and `AppQueueConsumers` must cover. A module's list
 * joins it here.
 */
export const AppQueueMessages = [...ChatQueueMessages] as const
