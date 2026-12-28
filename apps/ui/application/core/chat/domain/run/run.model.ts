import { Schema } from 'effect'

import { ChatId } from '#chat/domain/chat/chat.util'

export const RunStatus = Schema.Literals(['queued', 'started', 'completed', 'failed'])
export type RunStatus = typeof RunStatus.Type

/** An ask refused: the chat's newest Run is queued or started. */
export class RunActiveError extends Schema.TaggedError<RunActiveError>()('RunActiveError', {
  chatId: ChatId,
}) {
  override get message() {
    return `the newest Run of chat ${this.chatId} is still active`
  }
}
