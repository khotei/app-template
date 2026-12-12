import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat'
import { AppQueues } from '@app-template/application/queues'

import { ChatServicesLayer } from '#worker/queues/chat/chat.layer'
import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

/**
 * Each queue of `AppQueues` with its one handler, over every module's services, built once for
 * all: a queue left without a handler, or handled twice, fails typecheck. The leaves the services
 * reach stay open, for each host to provide.
 */
export const AppQueueHandlers = AppQueues.handle(UserMessageCreatedQueue, (event) =>
  ReplyToMessageHandler.handle(event),
)
  .handle(MessageRetriedQueue, (event) => ReplyToMessageHandler.handle(event))
  .handle(ChatInitializedQueue, (event) => ChatInitializedHandler.handle(event))
  .provide(ChatServicesLayer)
