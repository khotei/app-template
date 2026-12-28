import { Effect, Schema } from 'effect'
import type { AsyncResult } from 'effect/reactivity'
import { UiSchema } from 'effect/ui'

import { Message } from '#chat/domain/message/message.model'
import type { ListMessagesError } from '#chat/queries/list-messages.query'

/** The messages of the last read that succeeded; none where none has, as a chat opens with one. */
const read = { messages: Schema.Array(Message) }

/** What an open chat shows, whatever interface shows it. */
export const ChatScreen = UiSchema.TaggedEnum({
  Loading: read,
  NotFound: read,
  Ready: read,
  Replying: read,
  /** The last read failed; the chat is read again by itself. */
  Unavailable: read,
  UserUnknown: read,
})
export type ChatScreen = typeof ChatScreen.Type

export class ChatScreenPolicy {
  /** The screen of the chat's last read; a failed one keeps the messages read before it. */
  static readonly build = (
    result: AsyncResult.AsyncResult<ReadonlyArray<Message>, ListMessagesError>,
  ): ChatScreen => Effect.runSync(Effect.die(['todo', result]))

  /** Whether the chat takes a question now. */
  static readonly takesAsk = (screen: ChatScreen): boolean =>
    Effect.runSync(Effect.die(['todo', screen]))

  /** Whether a question can be typed: not in a chat that was never there. */
  static readonly hasForm = (screen: ChatScreen): boolean =>
    Effect.runSync(Effect.die(['todo', screen]))
}
