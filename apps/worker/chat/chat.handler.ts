import { Cause, Effect } from 'effect'

import {
  type MessageRetried,
  ReplyChatService,
  type UserMessageCreated,
} from '@app-template/application/chat'

const logFailed = (cause: Cause.Cause<unknown>) => Effect.logWarning('reply failed', cause)

/**
 * Replies to the event's user message, stored or retried, and ends its handling on any outcome but
 * a bug, logging each end but a defect, which the queue's `QueueWorker` logs.
 */
export const replyToMessage = Effect.fn('ChatHandler.replyToMessage')(
  function* (event: UserMessageCreated | MessageRetried) {
    const replies = yield* ReplyChatService
    return yield* replies.reply({
      userMessageId: event.messageId,
      chatId: event.chatId,
      userId: event.userId,
    })
  },
  Effect.catchTag('RunNotFoundError', () =>
    Effect.logInfo("reply skipped: no active Run for the event's message, chat and user"),
  ),
  // The Run holds these failures now, so the handling ends.
  Effect.catchTag(['RunStartedError', 'LlmError'], (error) => logFailed(Cause.fail(error))),
  // An interrupt skips every catch and tap, the `QueueWorker`'s log too; this handler still runs.
  Effect.onErrorIf(Cause.hasInterrupts, (cause) => logFailed(cause)),
  (reply, event) =>
    Effect.annotateLogs(reply, {
      messageId: event.messageId,
      chatId: event.chatId,
      userId: event.userId,
    }),
)
