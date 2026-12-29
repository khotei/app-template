import { Cause, Effect } from 'effect'

import { ReplyToMessageUseCase } from '@app-template/application/chat'
import type { MessageRetried, UserMessageCreated } from '@app-template/application/chat/queues'

export class ReplyToMessageHandler {
  /**
   * Replies to the event's user message, stored or retried, through the event's Run, and ends its
   * handling on any outcome but a bug, logging each end but a defect, which the queue's
   * `MessageQueue` consumer logs.
   */
  static readonly handle = Effect.fn('ReplyToMessageHandler.handle')(
    function* (event: MessageRetried | UserMessageCreated) {
      const replies = yield* ReplyToMessageUseCase
      return yield* replies.reply({
        chatId: event.chatId,
        id: event.runId,
        userId: event.userId,
      })
    },
    // The Run keeps an LlmError's or a RunStartedError's text, or had ended before it, so a
    // redelivery has no work.
    Effect.catchTags({
      LlmError: (error) => Effect.logWarning('reply failed', Cause.fail(error)),
      RunFinishedError: (error) => Effect.logInfo('reply skipped', Cause.fail(error)),
      RunNotFoundError: (error) => Effect.logInfo('reply skipped', Cause.fail(error)),
      RunStartedError: (error) => Effect.logWarning('reply failed', Cause.fail(error)),
    }),
    /*
     * An interrupt skips every catch and tap, the `MessageQueue` consumer's log too; this handler
     * still runs. Its Run may have ended either way: an interrupt that lands while the reply is
     * written waits for the commit, so the log says only that the handling was interrupted.
     */
    Effect.onErrorIf(
      (cause) => Cause.hasInterrupts(cause),
      (cause) => Effect.logWarning('reply interrupted', cause),
    ),
    (reply, event) =>
      Effect.annotateLogs(reply, {
        chatId: event.chatId,
        messageId: event.messageId,
        runId: event.runId,
        userId: event.userId,
      }),
  )
}
