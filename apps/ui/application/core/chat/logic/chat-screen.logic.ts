import { Array as Arr, Match, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { UiSchema } from 'effect/ui'

import { MessagePolicy } from '#chat/domain/message/message-policy'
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
  ): ChatScreen => {
    const messages = Option.getOrElse(AsyncResult.value(result), () => [])

    return AsyncResult.matchWithError(result, {
      onDefect: () => ChatScreen.Unavailable({ messages }),
      onError: (error) =>
        Match.valueTags(error, {
          ChatNotFoundError: () => ChatScreen.NotFound({ messages }),
          HttpClientError: () => ChatScreen.Unavailable({ messages }),
          IdentityUnknownError: () => ChatScreen.UserUnknown({ messages }),
          RequestInvalidError: () => ChatScreen.Unavailable({ messages }),
          SchemaError: () => ChatScreen.Unavailable({ messages }),
        }),
      onInitial: () => ChatScreen.Loading({ messages }),
      onSuccess: () =>
        MessagePolicy.hasActiveRun(messages)
          ? ChatScreen.Replying({ messages })
          : ChatScreen.Ready({ messages }),
    })
  }

  /** Whether the chat takes a question now. */
  static readonly takesAsk = (screen: ChatScreen): boolean =>
    ChatScreen.match(screen, {
      Loading: () => false,
      NotFound: () => false,
      Ready: () => true,
      Replying: () => false,
      Unavailable: () => false,
      UserUnknown: () => false,
    })

  /** Whether a question can be typed: not in a chat that was never there. */
  static readonly hasForm = (screen: ChatScreen): boolean =>
    ChatScreen.match(screen, {
      Loading: () => true,
      NotFound: ({ messages }) => Arr.isReadonlyArrayNonEmpty(messages),
      Ready: () => true,
      Replying: () => true,
      Unavailable: () => true,
      UserUnknown: () => true,
    })
}
