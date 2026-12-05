import { Schema } from 'effect'

import { UserId } from '@app-template/application/user'
import { resources } from '@app-template/kernel/aws'
import { EventQueue } from '@app-template/packages/aws/queue'

import { ChatId } from '#chat/domain/chat.util'
import { MessageId } from '#chat/domain/message.util'

/** The chat `chatId`, of the user `userId`, got its first user message, `messageId`. */
export class ChatInitialized extends Schema.TaggedClass<ChatInitialized>()('ChatInitialized', {
  chatId: ChatId,
  userId: UserId,
  messageId: MessageId,
}) {}

export class ChatInitializedQueue extends EventQueue<ChatInitializedQueue>()(
  '@app-template/application/chat/infrastructure/ChatInitializedQueue',
  { name: resources.queues.chatInitialized.name, schema: ChatInitialized },
) {}
