import { MessageQueue } from '@app-template/packages/aws/queue'

import {
  ChatInitialized,
  MessageRetried,
  UserMessageCreated,
} from '#chat/infrastructure/chat-queue.messages'
import { ChatInitializedHandler } from '#chat/queue-handlers/chat-initialized.handler'
import { ReplyToMessageHandler } from '#chat/queue-handlers/reply-to-message.handler'

/** The chat's queue messages' handlers, one per message, entered by its class. */
export const ChatQueueHandlers = [
  MessageQueue.on(UserMessageCreated, ReplyToMessageHandler.handle),
  MessageQueue.on(MessageRetried, ReplyToMessageHandler.handle),
  MessageQueue.on(ChatInitialized, ChatInitializedHandler.handle),
] as const
