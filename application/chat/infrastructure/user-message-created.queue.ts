import { Schema } from 'effect'

import { UserId } from '@app-template/application/user'
import { resources } from '@app-template/kernel/aws'
import { EventQueue } from '@app-template/packages/aws/queue'

import { ChatId } from '#chat/domain/chat.util'
import { MessageId } from '#chat/domain/message.util'

/** The user's message `messageId` was stored in the chat `chatId`, of the user `userId`. */
export class UserMessageCreated extends Schema.TaggedClass<UserMessageCreated>()(
  'UserMessageCreated',
  {
    chatId: ChatId,
    userId: UserId,
    messageId: MessageId,
  },
) {}

export class UserMessageCreatedQueue extends EventQueue<UserMessageCreatedQueue>()(
  '@app-template/application/chat/infrastructure/UserMessageCreatedQueue',
  { name: resources.queues.userMessageCreated.name, schema: UserMessageCreated },
) {}
