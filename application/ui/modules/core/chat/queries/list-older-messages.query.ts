import { Option } from 'effect'
import { UiHttpApi } from 'effect/ui'

import { Api } from '@app-template/api/rest'
import { ChatId, MessageId } from '@app-template/domain/chat'

import { ApiClient } from '#api-client'

/**
 * A chat's messages from `from` back, the newest first, page by page. `from` is the list's fixed start,
 * never a page's cursor. A page held is not read again: a delete of the chat is told by the next read
 * of `ListMessages`, while a Run still active behind a later one ends here untold.
 */
export class ListOlderMessages extends UiHttpApi.InfiniteService<ListOlderMessages>()(
  '@app-template/application/ui/modules/core/chat/queries/ListOlderMessages',
  {
    api: Api,
    args: { chatId: ChatId, from: MessageId },
    client: ApiClient,
    cursor: MessageId,
    endpoint: 'listMessages',
    group: 'chats',
    items: ({ items }) => items,
    key: ({ id }) => id,
    next: ({ nextCursor }) => nextCursor,
    // A first page that failed is stale whatever the time: only a reader's own try asks for it again.
    refetchOnConnectivity: false,
    refetchOnVisibility: false,
    request: ({ chatId, from }, cursor) => ({
      params: { chatId },
      query: { cursor: Option.getOrElse(cursor, () => from) },
    }),
    staleTime: 'Infinity',
  },
) {}
