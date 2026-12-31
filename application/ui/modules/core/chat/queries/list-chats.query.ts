import { Effect, Layer, Option } from 'effect'
import { Query } from 'effect/ui'

import { ChatId } from '@app-template/domain/chat'

import { UiChatPage } from '#chat/domain/chat/chat.model'
import { ChatRepository, ListChatsError } from '#chat/infra/chat.repository'

/** The user's chats by pages, the newest created first. */
export class ListChats extends Query.InfiniteService<ListChats>()(
  '@app-template/application/ui/modules/core/chat/queries/ListChats',
  {
    cursor: ChatId,
    error: ListChatsError,
    items: ({ items }) => items,
    key: ({ id }) => id,
    next: ({ nextCursor }) => nextCursor,
    page: UiChatPage,
    staleTime: '1 minute',
  },
) {
  static readonly layerNoDeps = ListChats.toLayer(
    Effect.gen(function* () {
      const { list } = yield* ChatRepository

      return (_, cursor) =>
        list(Option.match(cursor, { onNone: () => ({}), onSome: (cursor) => ({ cursor }) }))
    }),
  )
  static readonly layer = ListChats.layerNoDeps.pipe(Layer.provide(ChatRepository.layer))
}
