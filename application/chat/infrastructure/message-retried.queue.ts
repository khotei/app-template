import { Schema } from 'effect'

import { UserId } from '@app-template/application/user'
import { resources } from '@app-template/kernel/aws'
import { EventQueue } from '@app-template/packages/aws/queue'

import { ChatId } from '#chat/domain/chat.util'
import { MessageId } from '#chat/domain/message.util'

/** The user retried the reply to their message `messageId`, in the chat `chatId`, of `userId`. */
export class MessageRetried extends Schema.TaggedClass<MessageRetried>()('MessageRetried', {
  chatId: ChatId,
  userId: UserId,
  messageId: MessageId,
}) {}

export class MessageRetriedQueue extends EventQueue<MessageRetriedQueue>()(
  '@app-template/application/chat/infrastructure/MessageRetriedQueue',
  { name: resources.queues.messageRetried.name, schema: MessageRetried },
) {}
