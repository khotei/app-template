import { Schema } from 'effect'

import { ChatId } from '#chat/domain/chat/chat.util'

/** No such chat of the user: deleted, or another's. */
export class ChatNotFoundError extends Schema.TaggedError<ChatNotFoundError>()(
  'ChatNotFoundError',
  { id: ChatId },
) {
  override get message() {
    return `no chat ${this.id} of the user`
  }
}
