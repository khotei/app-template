import { Layer } from 'effect'

import {
  ChatInitialized,
  ChatQueueGroup,
  ChatService,
  ContextChatService,
  MessageRetried,
  MessageService,
  ReplyChatService,
  RunService,
  TitleChatService,
  UserMessageCreated,
} from '@app-template/application/chat'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

/**
 * The Layer of the chat's queue messages' handlers, one per message, entered by its class, over
 * the services they read, each by its `layerNoDeps`, leaving open the leaves they reach outside
 * through: the repositories, the transaction and the assistant.
 */
export const ChatQueueHandlers = MessageQueue.handlers(
  ChatQueueGroup,
  (handlers) =>
    handlers
      .handle(UserMessageCreated, ReplyToMessageHandler.handle)
      .handle(MessageRetried, ReplyToMessageHandler.handle)
      .handle(ChatInitialized, ChatInitializedHandler.handle),
  {
    services: Layer.mergeAll(ReplyChatService.layerNoDeps, TitleChatService.layerNoDeps).pipe(
      Layer.provide(ContextChatService.layerNoDeps),
      Layer.provide([ChatService.layerNoDeps, MessageService.layerNoDeps, RunService.layerNoDeps]),
    ),
  },
)
