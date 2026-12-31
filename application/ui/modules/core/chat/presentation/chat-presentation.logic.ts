import { Array as Arr, Duration, Match, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { UiSchema } from 'effect/ui'

import { MessageId, RunPolicy } from '@app-template/domain/chat'

import { UiMessage } from '#chat/domain/message/message.model'
import type { ListMessages } from '#chat/queries/list-messages.query'

const read = {
  /** Oldest first; empty only while no read has succeeded: a chat is made with its first message. */
  messages: Schema.Array(UiMessage),
  /** Where the messages before these start; none once these are all, or while none is read. */
  nextCursor: Schema.Option(MessageId),
}

/** What an open chat shows, whatever interface shows it. */
export const ChatPresentation = UiSchema.TaggedEnum({
  Loading: read,
  NotFound: read,
  Ready: read,
  Replying: read,
  /** The last read failed; the chat is read again by itself. */
  Unavailable: read,
  UserUnknown: read,
})
export type ChatPresentation = typeof ChatPresentation.Type

export class ChatPresentationPolicy {
  /** What the chat's last read shows; a failed one keeps the messages read before it. */
  static readonly build = (
    result: AsyncResult.AsyncResult<
      {
        readonly items: ReadonlyArray<UiMessage>
        readonly nextCursor: Option.Option<MessageId>
      },
      typeof ListMessages.error.Type
    >,
  ): ChatPresentation => {
    const { items, nextCursor } = AsyncResult.getOrElse(result, () => ({
      items: [],
      nextCursor: Option.none(),
    }))
    const shown = { messages: Arr.reverse(items), nextCursor }

    return AsyncResult.matchWithError(result, {
      onDefect: () => ChatPresentation.Unavailable(shown),
      onError: (error) =>
        Match.valueTags(error, {
          ChatNotFoundError: () => ChatPresentation.NotFound(shown),
          HttpApiClientError: () => ChatPresentation.Unavailable(shown),
          IdentityUnknownError: () => ChatPresentation.UserUnknown(shown),
          RequestInvalidError: () => ChatPresentation.Unavailable(shown),
        }),
      onInitial: () => ChatPresentation.Loading(shown),
      onSuccess: () =>
        Arr.some(items, ({ run }) => RunPolicy.isActive(run))
          ? ChatPresentation.Replying(shown)
          : ChatPresentation.Ready(shown),
    })
  }

  /** How long until the chat is read again; none where no later read can tell more. */
  static readonly findNextRead = (
    presentation: ChatPresentation,
  ): Option.Option<Duration.Duration> =>
    ChatPresentation.match(presentation, {
      Loading: () => Option.none(),
      NotFound: () => Option.none(),
      Ready: () => Option.none(),
      Replying: () => Option.some(Duration.seconds(2)),
      // Longer, as each failed read raises the notice of a lost api again.
      Unavailable: () => Option.some(Duration.seconds(10)),
      UserUnknown: () => Option.none(),
    })

  /** Whether the chat takes a question now. */
  static readonly isOpenToAsk = (presentation: ChatPresentation): boolean =>
    ChatPresentation.match(presentation, {
      Loading: () => false,
      NotFound: () => false,
      Ready: () => true,
      Replying: () => false,
      Unavailable: () => false,
      UserUnknown: () => false,
    })

  /** Whether older messages can be asked for: not once the chat is gone or its user unknown. */
  static readonly isOpenToRead = (presentation: ChatPresentation): boolean =>
    ChatPresentation.match(presentation, {
      Loading: () => true,
      NotFound: () => false,
      Ready: () => true,
      Replying: () => true,
      Unavailable: () => true,
      UserUnknown: () => false,
    })

  /** Whether a question can be typed: not in a chat that was never there. */
  static readonly hasForm = (presentation: ChatPresentation): boolean =>
    ChatPresentation.match(presentation, {
      Loading: () => true,
      NotFound: ({ messages }) => Arr.isReadonlyArrayNonEmpty(messages),
      Ready: () => true,
      Replying: () => true,
      Unavailable: () => true,
      UserUnknown: () => true,
    })
}
