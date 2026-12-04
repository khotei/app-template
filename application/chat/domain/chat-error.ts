import { Schema } from 'effect'

import { ChatBusyError, ChatNotFoundError } from '#chat/domain/chat.model'
import { MessageNotFoundError } from '#chat/domain/message.model'
import { RunNotFoundError, RunNotRetryableError, RunStartedError } from '#chat/domain/run.model'

/**
 * The chat module's error: what one of its services fails with, by its reason. Its text is the
 * reason's under its name, so a Run failed with one keeps what ended it.
 */
export class ChatError extends Schema.TaggedError<ChatError>()('ChatError', {
  reason: Schema.Union([
    ChatNotFoundError,
    ChatBusyError,
    MessageNotFoundError,
    RunNotFoundError,
    RunNotRetryableError,
    RunStartedError,
  ]),
}) {
  override get message() {
    return `${this.reason._tag}: ${this.reason.message}`
  }
}
