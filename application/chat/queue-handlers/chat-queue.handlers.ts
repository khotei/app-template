import { MessageQueue } from '@app-template/packages/aws/queue'

import {
  ChatInitialized,
  MessageRetried,
  UserMessageCreated,
} from '#chat/infrastructure/chat-queue.messages'
import { ChatInitializedHandler } from '#chat/queue-handlers/chat-initialized.handler'
import { MessageRetriedHandler } from '#chat/queue-handlers/message-retried.handler'
import { UserMessageCreatedHandler } from '#chat/queue-handlers/user-message-created.handler'

/** The chat's queue messages' handlers, one per message, entered by its class. */
export const ChatQueueHandlers = [
  MessageQueue.on(UserMessageCreated, UserMessageCreatedHandler.handle),
  MessageQueue.on(MessageRetried, MessageRetriedHandler.handle),
  MessageQueue.on(ChatInitialized, ChatInitializedHandler.handle),
] as const
