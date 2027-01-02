import { Option } from 'effect'
import { UiHttpApi } from 'effect/ui'

import { Api } from '@app-template/api/rest'
import { ChatId } from '@app-template/domain/chat'

import { ApiClient } from '#api-client'

/** The user's chats by pages, the newest created first. */
export class ListChats extends UiHttpApi.InfiniteService<ListChats>()(
  '@app-template/application/ui/modules/core/chat/queries/ListChats',
  {
    api: Api,
    client: ApiClient,
    cursor: ChatId,
    endpoint: 'list',
    group: 'chats',
    items: ({ items }) => items,
    key: ({ id }) => id,
    next: ({ nextCursor }) => nextCursor,
    request: (_, cursor) => ({
      query: Option.match(cursor, { onNone: () => ({}), onSome: (cursor) => ({ cursor }) }),
    }),
    staleTime: '1 minute',
  },
) {}
