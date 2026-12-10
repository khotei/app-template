import { Cause, Effect } from 'effect'

import type { MessageRetried, UserMessageCreated } from '#chat/infrastructure/chat-queue.messages'
import { ReplyChatService } from '#chat/services/reply-chat.service'

export class ReplyToMessageHandler {
  /**
   * Replies to the event's user message, stored or retried, and ends its handling on any outcome
   * but a bug, logging each end but a defect, which the queue's `MessageQueue` consumer logs.
   */
  static readonly handle = Effect.fn('ReplyToMessageHandler.handle')(
    function* (event: UserMessageCreated | MessageRetried) {
      const replies = yield* ReplyChatService
      return yield* replies.reply({
        userMessageId: event.messageId,
        chatId: event.chatId,
        userId: event.userId,
      })
    },
    Effect.catchReasons(
      'ChatError',
      {
        RunNotFoundError: () =>
          Effect.logInfo("reply skipped: no active Run for the event's message, chat and user"),
        // The Run holds this failure and the assistant's now, so the handling ends.
        RunStartedError: (reason) => Effect.logWarning('reply failed', Cause.fail(reason)),
      },
      // A reply fails with no other reason of the module's error.
      (reason) => Effect.die(reason),
    ),
    Effect.catchTag('LlmError', (error) => Effect.logWarning('reply failed', Cause.fail(error))),
    // An interrupt skips every catch and tap, the `MessageQueue` consumer's log too; this handler still runs.
    // Its Run may have ended either way: an interrupt that lands while the reply is written waits
    // for the commit, so the log says only that the handling was interrupted.
    Effect.onErrorIf(
      (cause) => Cause.hasInterrupts(cause),
      (cause) => Effect.logWarning('reply interrupted', cause),
    ),
    (reply, event) =>
      Effect.annotateLogs(reply, {
        messageId: event.messageId,
        chatId: event.chatId,
        userId: event.userId,
      }),
  )
}
