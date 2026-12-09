import { Cause, Effect } from 'effect'

import type { ChatInitialized } from '#chat/infrastructure/chat-queue.messages'
import { TitleChatService } from '#chat/services/title-chat.service'

export class ChatInitializedHandler {
  /**
   * Titles the user's chat from the event's first message; a message not found, a chat gone or
   * titled meanwhile, or an assistant error, is logged and skipped.
   */
  static readonly handle = Effect.fn('ChatInitializedHandler.handle')(
    function* (event: ChatInitialized) {
      const titles = yield* TitleChatService
      return yield* titles.title({
        id: event.messageId,
        chatId: event.chatId,
        userId: event.userId,
      })
    },
    Effect.catchReasons(
      'ChatError',
      {
        MessageNotFoundError: () => Effect.logInfo('title skipped: message not found'),
        ChatNotFoundError: () => Effect.logInfo('title skipped: chat deleted or titled'),
      },
      // A title fails with no other reason of the module's error.
      (reason) => Effect.die(reason),
    ),
    Effect.catchTag('LlmError', (error) =>
      Effect.logWarning('title skipped: the assistant failed', Cause.fail(error)),
    ),
    (title, event) =>
      Effect.annotateLogs(title, {
        messageId: event.messageId,
        chatId: event.chatId,
        userId: event.userId,
      }),
  )
}
