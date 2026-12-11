import {
  ChatInitialized,
  ChatQueueGroup,
  MessageRetried,
  UserMessageCreated,
} from '@app-template/application/chat'
import { MessageQueue } from '@app-template/packages/aws/queue'

import { ChatInitializedHandler } from '#worker/queues/chat/chat-initialized.handler'
import { ReplyToMessageHandler } from '#worker/queues/chat/reply-to-message.handler'

/** The Layer of the chat's queue messages' handlers, one per message, entered by its class. */
export const ChatQueueHandlers = MessageQueue.handlers(ChatQueueGroup, (handlers) =>
  handlers
    .handle(UserMessageCreated, ReplyToMessageHandler.handle)
    .handle(MessageRetried, ReplyToMessageHandler.handle)
    .handle(ChatInitialized, ChatInitializedHandler.handle),
)
