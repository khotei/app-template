import { Layer } from 'effect'

import {
  ChatService,
  ContextChatService,
  MessageService,
  ReplyChatService,
  RunService,
  TitleChatService,
} from '@app-template/application/chat'
import {
  ChatInitializedQueue,
  MessageRetriedQueue,
  UserMessageCreatedQueue,
} from '@app-template/application/chat/queues'
import { AppQueues } from '@app-template/application/queues'
import { LlmUsageService, UserLlmUsageMeter } from '@app-template/application/usage'

import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

/**
 * Each queue of `AppQueues` with its one handler, over every module's services, each by its
 * `layerNoDeps`, built once for all, the usage meter the chat's services bill through among them:
 * a queue left without a handler, or handled twice, fails typecheck. The leaves the services reach
 * (the repositories, the transaction, the assistant) stay open, for each host to provide.
 */
export const AppQueueHandlers = AppQueues.handle(UserMessageCreatedQueue, (event) =>
  ReplyToMessageHandler.handle(event),
)
  .handle(MessageRetriedQueue, (event) => ReplyToMessageHandler.handle(event))
  .handle(ChatInitializedQueue, (event) => ChatInitializedHandler.handle(event))
  .provide(
    Layer.mergeAll(ReplyChatService.layerNoDeps, TitleChatService.layerNoDeps).pipe(
      Layer.provide(ContextChatService.layerNoDeps),
      Layer.provide([ChatService.layerNoDeps, MessageService.layerNoDeps, RunService.layerNoDeps]),
      Layer.provide(UserLlmUsageMeter.layerNoDeps),
      Layer.provide(LlmUsageService.layerNoDeps),
    ),
  )
