import { Array as Arr, Duration, Match, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { UiSchema } from 'effect/ui'

import { MessagePolicy } from '#chat/domain/message/message-policy'
import { Message } from '#chat/domain/message/message.model'
import type { ListMessagesError } from '#chat/infra/chat.repository'

/** Empty only while no read has succeeded: a chat is made with its first message. */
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

  /** How long until the chat is read again; none where no later read can tell more. */
  static readonly findNextRead = (screen: ChatScreen): Option.Option<Duration.Duration> =>
    ChatScreen.match(screen, {
      Loading: () => Option.none(),
      NotFound: () => Option.none(),
      Ready: () => Option.none(),
      Replying: () => Option.some(Duration.seconds(2)),
      // Longer, as each failed read raises the notice of a lost api again.
      Unavailable: () => Option.some(Duration.seconds(10)),
      UserUnknown: () => Option.none(),
    })

  /** Whether the chat takes a question now. */
  static readonly isOpenToAsk = (screen: ChatScreen): boolean =>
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
