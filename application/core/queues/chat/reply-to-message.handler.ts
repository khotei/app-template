import { Effect } from 'effect'

import { ReplyRunFlow, ReplyToMessageUseCase } from '#chat'
import type { MessageRetried, UserMessageCreated } from '#chat/queues'

export class ReplyToMessageHandler {
  /**
   * Replies to the event's user message, stored or retried, through the event's Run, whose flow
   * ends the handling on any outcome but a defect or an interrupt.
   */
  static readonly handle = Effect.fn('ReplyToMessageHandler.handle')(
    function* (event: MessageRetried | UserMessageCreated) {
      const flow = yield* ReplyRunFlow
      const replies = yield* ReplyToMessageUseCase
      const where = { chatId: event.chatId, id: event.runId, userId: event.userId }
      return yield* flow.withHandle(where, (run) => replies.reply(run))
    },
    (handling, event) =>
      Effect.annotateLogs(handling, {
        chatId: event.chatId,
        messageId: event.messageId,
        runId: event.runId,
        userId: event.userId,
      }),
  )
}
