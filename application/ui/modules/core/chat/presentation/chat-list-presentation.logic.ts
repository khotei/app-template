import { Array as Arr, DateTime, Match, Option, Result, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { type Query, UiSchema } from 'effect/ui'

import { ChatReadPolicy } from '#chat/domain/chat/chat-read-policy'
import { UiChat } from '#chat/domain/chat/chat.model'
import type { GetChat } from '#chat/queries/get-chat.query'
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

type ReadChatsResult = AsyncResult.AsyncResult<ReadChats, ListChatsError>

/**
 * The last read of the chats that `result` holds, which a failed one keeps. Its time is that of the
 * read from the first page on, which a page of older chats does not move.
 */
const findRead = (
  result: ReadChatsResult,
): Option.Option<AsyncResult.Success<ReadChats, ListChatsError>> =>
  AsyncResult.match(result, {
    onFailure: ({ previousSuccess }) => previousSuccess,
    onInitial: () => Option.none(),
    onSuccess: (read) => Option.some(read),
  })

export class ChatListPresentationPolicy {
  /**
   * The chats of the list that are each read by themselves, as a reply or a title of theirs is still
   * to come, and what `GetChat` reads each by: the chat, and when the list was read.
   */
  static readonly findOwnReads = (
    result: ReadChatsResult,
  ): ReadonlyArray<typeof GetChat.args.Type> =>
    Option.match(findRead(result), {
      onNone: () => [],
      onSome: ({ timestamp, value }) => {
        const after = DateTime.makeUnsafe(timestamp)

        return Arr.filterMap(value.items, (chat) =>
          ChatReadPolicy.isChangeAwaited(chat, after)
            ? Result.succeed({ after, chatId: chat.id })
            : Result.failVoid,
        )
      },
    })

  /** What the last read of the list shows; a failed one keeps the chats read before it. */
  static readonly build = (result: ReadChatsResult): ChatListPresentation => {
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
