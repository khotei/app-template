import { Array as Arr, DateTime, Match, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { type Query, UiSchema } from 'effect/ui'

import { UiChat } from '#chat/domain/chat/chat.model'
import type { ListChats } from '#chat/queries/list-chats.query'

/** What stands past the last chat read: older ones to read, being read or not read, or nothing. */
export const OlderChats = Schema.Literals(['available', 'failed', 'loading', 'none'])
export type OlderChats = typeof OlderChats.Type

type ListChatsError = typeof ListChats.error.Type

const read = { chats: Schema.Array(UiChat) }

/** What the list of the user's chats shows, whatever interface shows it. */
export const ChatListPresentation = UiSchema.TaggedEnum({
  Empty: {},
  Loading: {},
  Ready: { ...read, older: OlderChats },
  /** The last read of the list failed; it is read again once the tab is shown or online again. */
  Unavailable: {
    ...read,
    /** Whether that read is under way: nothing is left to press meanwhile. */
    retrying: Schema.Boolean,
  },
  UserUnknown: read,
})
export type ChatListPresentation = typeof ChatListPresentation.Type

/** What `ListChats` holds, as an interface's query opens it. */
export type ReadChats = {
  readonly items: ReadonlyArray<UiChat>
  readonly more: Query.More<ListChatsError>
}

const isUserUnknown = (error: ListChatsError): boolean =>
  Match.valueTags(error, {
    HttpApiClientError: () => false,
    IdentityUnknownError: () => true,
    RequestInvalidError: () => false,
  })

const buildReady = ({ items: chats, more }: ReadChats): ChatListPresentation =>
  Match.valueTags(more, {
    Available: () => ChatListPresentation.Ready({ chats, older: 'available' }),
    End: () => ChatListPresentation.Ready({ chats, older: 'none' }),
    Failed: ({ error }) =>
      isUserUnknown(error)
        ? ChatListPresentation.UserUnknown({ chats })
        : ChatListPresentation.Ready({ chats, older: 'failed' }),
    Loading: () => ChatListPresentation.Ready({ chats, older: 'loading' }),
  })

export class ChatListPresentationPolicy {
  /**
   * When the chats that `result` holds were read, a failed read keeping those before it: the time
   * they were last read from the first page on, which a page of older ones does not move.
   */
  static readonly findReadAt = (
    result: AsyncResult.AsyncResult<ReadChats, ListChatsError>,
  ): Option.Option<DateTime.Utc> =>
    Option.map(
      AsyncResult.isFailure(result)
        ? result.previousSuccess
        : Option.liftPredicate(result, AsyncResult.isSuccess),
      ({ timestamp }) => DateTime.makeUnsafe(timestamp),
    )

  /** What the last read of the list shows; a failed one keeps the chats read before it. */
  static readonly build = (
    result: AsyncResult.AsyncResult<ReadChats, ListChatsError>,
  ): ChatListPresentation => {
    const chats = Option.match(AsyncResult.value(result), {
      onNone: () => [],
      onSome: ({ items }) => items,
    })

    return AsyncResult.matchWithError(result, {
      onDefect: (_, { waiting }) => ChatListPresentation.Unavailable({ chats, retrying: waiting }),
      onError: (error, { waiting }) =>
        isUserUnknown(error)
          ? ChatListPresentation.UserUnknown({ chats })
          : ChatListPresentation.Unavailable({ chats, retrying: waiting }),
      onInitial: () => ChatListPresentation.Loading(),
      onSuccess: ({ value }) =>
        Arr.isReadonlyArrayEmpty(value.items) ? ChatListPresentation.Empty() : buildReady(value),
    })
  }
}
