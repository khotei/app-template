import { Cause, Effect } from 'effect'

import { TitleChatUseCase } from '@app-template/application/chat'
import type { ChatInitialized } from '@app-template/application/chat/queues'

export class ChatInitializedHandler {
  /**
   * Titles the user's chat from the event's first message; a message not found, a chat gone or
   * titled meanwhile, or an assistant error, is logged and skipped. A chat titled or deleted
   * between the job's last read and its write makes the job die, and the event's next delivery
   * skips it.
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
      // The chat was deleted, or its user titled it meanwhile.
      ChatNotFoundError: (error) => Effect.logInfo('title skipped', Cause.fail(error)),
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
