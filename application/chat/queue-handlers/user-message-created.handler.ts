import { Effect } from 'effect'

import type { UserMessageCreated } from '#chat/infrastructure/chat-queue.messages'
import { replyToMessage } from '#chat/queue-handlers/chat.handler'

export class UserMessageCreatedHandler {
  static readonly handle = Effect.fn('UserMessageCreatedHandler.handle')(
    (event: UserMessageCreated) => replyToMessage(event),
  )
}
