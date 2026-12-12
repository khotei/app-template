import { Layer } from 'effect'

import { ChatQueueHandlers } from '#worker/queues/chat/chat-queue.handlers'

/**
 * The listeners of every module's queues: the process's poll requires one per queue of
 * `AppQueues`, so a queue left out fails typecheck, and a Lambda builds them to run its own.
 */
export const AppQueueHandlers = Layer.mergeAll(ChatQueueHandlers)
