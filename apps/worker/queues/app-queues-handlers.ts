import { Layer } from 'effect'

import {
  ChatInitializedQueue,
  ChatService,
  ContextChatService,
  MessageRetriedQueue,
  MessageService,
  ReplyChatService,
  RunService,
  TitleChatService,
  UserMessageCreatedQueue,
} from '@app-template/application/chat'
import { AppQueues } from '@app-template/application/queues'
import { LlmUsageService } from '@app-template/application/usage'

import { ChatUsageMeterLayer } from '#worker/chat/chat-usage-meter.layer'
import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

/**
 * Each queue of `AppQueues` with its one handler, over every module's services, each by its
 * `layerNoDeps`, built once for all, the chat's usage meter by the worker's layer over the usage
 * service: a queue left without a handler, or handled twice, fails typecheck. The leaves the
 * services reach (the repositories, the transaction, the assistant) stay open, for each host to
 * provide.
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
      Layer.provide(ChatUsageMeterLayer),
      Layer.provide(LlmUsageService.layerNoDeps),
    ),
  )
