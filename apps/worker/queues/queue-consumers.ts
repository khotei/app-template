import { AppQueueMessages } from '@app-template/application/queues/messages'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { ChatQueueHandlers } from '#worker/queues/chat/chat-queue.handlers'

/**
 * The consumer of each of the app's queues, by the queue's name, each running its message's one
 * handler: a message of `AppQueueMessages` with no handler, an unlisted one or one handled twice
 * fails typecheck. The worker alone plugs it into a receive, a poll or a Lambda's event source.
 */
export const AppQueueConsumers = MessageQueue.consumers(AppQueueMessages, [...ChatQueueHandlers])
