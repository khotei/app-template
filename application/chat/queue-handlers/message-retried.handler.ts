import { Effect } from 'effect'

import type { MessageRetried } from '#chat/infrastructure/chat-queue.messages'
import { replyToMessage } from '#chat/queue-handlers/chat.handler'

export class MessageRetriedHandler {
  static readonly handle = Effect.fn('MessageRetriedHandler.handle')((event: MessageRetried) =>
    replyToMessage(event),
  )
}
