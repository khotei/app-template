import { ChatQueues } from '@app-template/application/chat/queue-messages'

/**
 * Every module's queues: the one list the stack creates the queues and the worker's Lambdas from,
 * and the worker's poll listens on. A module's queues join it here.
 */
export const AppQueues = [...ChatQueues] as const

export type AppQueue = (typeof AppQueues)[number]
