import { Cause, Effect } from 'effect'

import { TitleChatUseCase } from '@app-template/application/chat'
import type { ChatInitialized } from '@app-template/application/chat/queues'

export class ChatInitializedHandler {
  /**
   * Titles the user's chat from the event's first message; a message not found, or an
   * assistant error, is logged and skipped.
   */
  static readonly handle = Effect.fn('ChatInitializedHandler.handle')(
    function* (event: ChatInitialized) {
      const titles = yield* TitleChatUseCase
      return yield* titles.title({
        chatId: event.chatId,
        id: event.messageId,
        userId: event.userId,
      })
    },
    Effect.catchTags({
      LlmError: (error) => Effect.logWarning('title skipped', Cause.fail(error)),
      MessageNotFoundError: (error) => Effect.logInfo('title skipped', Cause.fail(error)),
    }),
    (title, event) =>
      Effect.annotateLogs(title, {
        chatId: event.chatId,
        messageId: event.messageId,
        userId: event.userId,
      }),
  )
}
