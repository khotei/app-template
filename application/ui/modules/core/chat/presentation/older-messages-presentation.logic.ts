import { Array as Arr, Match, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { type Query, UiSchema } from 'effect/ui'

import { UiMessage } from '#chat/domain/message/message.model'
import type { ListOlderMessages } from '#chat/queries/list-older-messages.query'

type ListOlderMessagesError = typeof ListOlderMessages.error.Type

/** Oldest first; empty until the first page is read. */
const read = { messages: Schema.Array(UiMessage) }

/** What a chat with older messages than its newest ones shows over them, whatever interface shows it. */
export const OlderMessagesPresentation = UiSchema.TaggedEnum({
  /** There are more, and none is being read. */
  Available: read,
  Ended: read,
  /** The last page asked for was not read; it can be asked for again. */
  Failed: read,
  /** The api refused the request itself, as it would again. */
  Invalid: read,
  Loading: read,
  NotFound: read,
  UserUnknown: read,
})
export type OlderMessagesPresentation = typeof OlderMessagesPresentation.Type

export class OlderMessagesPresentationPolicy {
  /** What the pages read so far show; one that failed keeps those before it. */
  static readonly build = (
    result: AsyncResult.AsyncResult<
      {
        readonly items: ReadonlyArray<UiMessage>
        readonly more: Query.More<ListOlderMessagesError>
      },
      ListOlderMessagesError
    >,
  ): OlderMessagesPresentation => {
    const { items } = AsyncResult.getOrElse(result, () => ({ items: [] }))
    const shown = { messages: Arr.reverse(items) }

    if (result.waiting) return OlderMessagesPresentation.Loading(shown)

    const buildFailed = (error: ListOlderMessagesError) =>
      Match.valueTags(error, {
        ChatNotFoundError: () => OlderMessagesPresentation.NotFound(shown),
        HttpApiClientError: () => OlderMessagesPresentation.Failed(shown),
        IdentityUnknownError: () => OlderMessagesPresentation.UserUnknown(shown),
        RequestInvalidError: () => OlderMessagesPresentation.Invalid(shown),
      })

    return AsyncResult.matchWithError(result, {
      onDefect: () => OlderMessagesPresentation.Failed(shown),
      // The first page's failure; a later one's is told by `more`.
      onError: (error) => buildFailed(error),
      onInitial: () => OlderMessagesPresentation.Available(shown),
      onSuccess: ({ value: { more } }) =>
        Match.valueTags(more, {
          Available: () => OlderMessagesPresentation.Available(shown),
          End: () => OlderMessagesPresentation.Ended(shown),
          Failed: ({ error }) => buildFailed(error),
          Loading: () => OlderMessagesPresentation.Loading(shown),
        }),
    })
  }
}
