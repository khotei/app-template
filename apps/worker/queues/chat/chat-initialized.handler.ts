import { Cause, Effect } from 'effect'

import { ChatTitleGenerator } from '@app-template/application/chat'
import type { ChatInitialized } from '@app-template/application/chat/queues'

export class ChatInitializedHandler {
  /**
   * Titles the user's chat from the event's first message; a message not found, a chat gone or
   * titled meanwhile, or an assistant error, is logged and skipped.
   */
  static readonly handle = Effect.fn('ChatInitializedHandler.handle')(
    function* (event: ChatInitialized) {
      const titles = yield* ChatTitleGenerator
      return yield* titles.title({
        id: event.messageId,
        chatId: event.chatId,
        userId: event.userId,
      })
    },
    Effect.catchTags({
      MessageNotFoundError: (error) => Effect.logInfo('title skipped', Cause.fail(error)),
      // The chat was deleted, or its user titled it meanwhile.
      ChatNotFoundError: (error) => Effect.logInfo('title skipped', Cause.fail(error)),
      LlmError: (error) => Effect.logWarning('title skipped', Cause.fail(error)),
    }),
    (title, event) =>
      Effect.annotateLogs(title, {
        messageId: event.messageId,
        chatId: event.chatId,
        userId: event.userId,
      }),
  )
}
