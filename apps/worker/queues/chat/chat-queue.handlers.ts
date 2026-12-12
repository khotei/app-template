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

import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

/**
 * The listeners of the chat's queues, one per queue, over the services their handlers read, each
 * by its `layerNoDeps` and built once for all three, leaving open the leaves they reach outside
 * through: the repositories, the transaction and the assistant.
 */
export const ChatQueueHandlers = Layer.mergeAll(
  UserMessageCreatedQueue.listen(ReplyToMessageHandler.handle),
  MessageRetriedQueue.listen(ReplyToMessageHandler.handle),
  ChatInitializedQueue.listen(ChatInitializedHandler.handle),
).pipe(
  Layer.provide(
    Layer.mergeAll(ReplyChatService.layerNoDeps, TitleChatService.layerNoDeps).pipe(
      Layer.provide(ContextChatService.layerNoDeps),
      Layer.provide([ChatService.layerNoDeps, MessageService.layerNoDeps, RunService.layerNoDeps]),
    ),
  ),
)
