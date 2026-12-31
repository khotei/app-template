import { Match, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import type { RunStatus } from '@app-template/domain/chat'

import type { UiChat } from '#chat/domain/chat/chat.model'
import type { GetChat } from '#chat/queries/get-chat.query'

/** What a chat's row in the list tells of its newest reply. */
export const ChatRowReply = Schema.Literals(['failed', 'none', 'replying'])
export type ChatRowReply = typeof ChatRowReply.Type

const rowReplies = {
  cancelled: 'none',
  completed: 'none',
  failed: 'failed',
  queued: 'replying',
  started: 'replying',
} as const satisfies Record<RunStatus, ChatRowReply>

type ChatRowPresentation = { readonly reply: ChatRowReply; readonly title: UiChat['title'] }

const buildRead = ({ run, title }: UiChat): ChatRowPresentation => ({
  reply: Option.match(run, { onNone: () => 'none', onSome: ({ status }) => rowReplies[status] }),
  title,
})

export class ChatRowPresentationPolicy {
  /**
   * What the row of `chat`, as the list holds it, shows: what `own`, the chat's own read, answered,
   * else the list's word, with no mark once the chat is not found or the user unknown: it is then
   * read no more, and a mark would tell of a reply for ever.
   *
   * `own` is the read that follows this very read of the list, never one kept from an earlier one:
   * nothing here tells an older answer from a later one.
   */
  static readonly build = (
    chat: UiChat,
    own: AsyncResult.AsyncResult<UiChat, typeof GetChat.error.Type>,
  ): ChatRowPresentation => {
    const latest = AsyncResult.getOrElse(own, () => chat)
    const unmarked: ChatRowPresentation = { reply: 'none', title: latest.title }

    return AsyncResult.matchWithError(own, {
      onDefect: () => buildRead(latest),
      onError: (error) =>
        Match.valueTags(error, {
          ChatNotFoundError: () => unmarked,
          HttpApiClientError: () => buildRead(latest),
          IdentityUnknownError: () => unmarked,
          RequestInvalidError: () => buildRead(latest),
        }),
      onInitial: () => buildRead(latest),
      onSuccess: () => buildRead(latest),
    })
  }
}
