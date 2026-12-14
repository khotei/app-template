import { Layer } from 'effect'

import { ReplyChatService, TitleChatService } from '@app-template/application/chat'
import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat/queues'
import { AppQueues } from '@app-template/application/queues'

import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

/**
 * Each queue of `AppQueues` with its one handler, the services they read left open, as a
 * service's `layerNoDeps` is: a test gives them doubles. A queue left without a handler, or handled
 * twice, fails typecheck.
 */
export const AppQueueRoutes = AppQueues.handle(UserMessageCreatedQueue, (event) =>
  ReplyToMessageHandler.handle(event),
)
  .handle(MessageRetriedQueue, (event) => ReplyToMessageHandler.handle(event))
  .handle(ChatInitializedQueue, (event) => ChatInitializedHandler.handle(event))

/**
 * `AppQueueRoutes` over the services they read, each by its `layer`, which closes its module's
 * services and repositories and the services of other modules it reads, built once for all; the
 * host gives the platform: the database's client and the assistant.
 */
export const AppQueueHandlers = AppQueueRoutes.provide(
  Layer.mergeAll(ReplyChatService.layer, TitleChatService.layer),
)
