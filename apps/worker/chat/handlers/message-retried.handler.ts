import { Effect } from 'effect'

import type { MessageRetried } from '@app-template/application/chat'

import { replyToMessage } from '#worker/chat/chat.handler'

/** The handler of `MessageRetried`, which replies again to the message the event names. */
export class MessageRetriedHandler {
  static readonly handle = Effect.fn('MessageRetriedHandler.handle')((event: MessageRetried) =>
    replyToMessage(event),
  )
}
