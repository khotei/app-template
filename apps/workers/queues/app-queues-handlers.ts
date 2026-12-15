import { Layer } from 'effect'

import { ChatReplier, ChatTitleGenerator } from '@app-template/application/chat'
import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat/queues'
import { AppQueues } from '@app-template/queues'

import { ChatInitializedHandler } from '#workers/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#workers/queues/chat/reply-to-message.handler'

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
 * services and repositories and the services of other modules it reads, built once by each
 * queue's poll or Lambda; the host gives the platform: the database's client and the assistant.
 */
export const AppQueueHandlers = AppQueueRoutes.provide(
  Layer.mergeAll(ChatReplier.layer, ChatTitleGenerator.layer),
)
