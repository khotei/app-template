import { ChatInitialized, MessageRetried, UserMessageCreated } from '@app-template/application/chat'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

/** The chat's queue messages' handlers, one per message, entered by its class. */
export const ChatQueueHandlers = [
  MessageQueue.on(UserMessageCreated, ReplyToMessageHandler.handle),
  MessageQueue.on(MessageRetried, ReplyToMessageHandler.handle),
  MessageQueue.on(ChatInitialized, ChatInitializedHandler.handle),
] as const
