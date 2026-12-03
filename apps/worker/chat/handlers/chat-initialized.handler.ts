import { Cause, Effect } from 'effect'

import { type ChatInitialized, TitleChatService } from '@app-template/application/chat'

/** The handler of `ChatInitialized`, which titles the chat the event names. */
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
    Effect.catchTags({
      LlmError: (error) =>
        Effect.logWarning('title skipped: the assistant failed', Cause.fail(error)),
      MessageNotFoundError: () => Effect.logInfo('title skipped: message not found'),
      ChatNotFoundError: () => Effect.logInfo('title skipped: chat deleted or titled'),
    }),
    (title, event) =>
      Effect.annotateLogs(title, {
        messageId: event.messageId,
        chatId: event.chatId,
        userId: event.userId,
      }),
  )
}
