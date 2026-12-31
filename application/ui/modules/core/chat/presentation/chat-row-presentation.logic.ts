import { DateTime, Match, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'

import type { RunStatus } from '@app-template/domain/chat'

import type { UiChat } from '#chat/domain/chat/chat.model'
import type { GetChatError } from '#chat/infra/chat.repository'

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
   * What the row of `chat`, as its page holds it, shows beside `own`, the chat's own read: the later
   * of the two, with no mark once the chat is not found.
   */
  static readonly build = (
    chat: UiChat,
    own: AsyncResult.AsyncResult<UiChat, GetChatError>,
  ): ChatRowPresentation => {
    const latest = AsyncResult.value(own).pipe(
      Option.filter(({ readAt }) => DateTime.isGreaterThanOrEqualTo(readAt, chat.readAt)),
      Option.getOrElse(() => chat),
    )

    return AsyncResult.matchWithError(own, {
      onDefect: () => buildRead(latest),
      onError: (error) =>
        Match.valueTags(error, {
          ChatNotFoundError: (): ChatRowPresentation => ({ reply: 'none', title: latest.title }),
          HttpClientError: () => buildRead(latest),
          IdentityUnknownError: () => buildRead(latest),
          RequestInvalidError: () => buildRead(latest),
          SchemaError: () => buildRead(latest),
        }),
      onInitial: () => buildRead(latest),
      onSuccess: () => buildRead(latest),
    })
  }
}
