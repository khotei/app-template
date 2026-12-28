import { Effect } from 'effect'

import type { Message } from '#chat/domain/message/message.model'

export class MessagePolicy {
  /** Whether a reply is still to come: the chat takes no ask, and its messages are read again. */
  static readonly hasActiveRun = (messages: ReadonlyArray<Message>): boolean =>
    Effect.runSync(Effect.die(['todo', messages]))
}
