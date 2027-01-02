import { UiHttpApi } from 'effect/ui'

import { Api } from '@app-template/api/rest'
import { ChatId } from '@app-template/domain/chat'

import { ApiClient } from '#api-client'

/** The newest page of a chat's messages, the newest first. */
export class ListMessages extends UiHttpApi.QueryService<ListMessages>()(
  '@app-template/application/ui/modules/core/chat/queries/ListMessages',
  {
    api: Api,
    args: { chatId: ChatId },
    client: ApiClient,
    endpoint: 'listMessages',
    group: 'chats',
    request: ({ chatId }) => ({ params: { chatId }, query: {} }),
    staleTime: 0,
  },
) {}
