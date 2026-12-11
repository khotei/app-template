import { ChatQueueHandlers } from '#worker/queues/chat/chat-queue.handlers'

/**
 * Each group's handlers Layer, one per group of `AppQueueMessages`: the process's poll requires
 * them all, so a group left out fails typecheck, and a Lambda builds its message's group's alone.
 * The worker alone plugs them into a receive, a poll or a Lambda's event source.
 */
export const AppQueueHandlers = [ChatQueueHandlers] as const
