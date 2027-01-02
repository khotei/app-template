import { UiHttpApi } from 'effect/ui'

import { Api } from '@app-template/api/rest'

import { ApiClient } from '#api-client'
import { MessageString } from '#chat/domain/message/message.util'
import { ListChats } from '#chat/queries/list-chats.query'

/** Makes a chat of its first question and answers the chat. */
export class CreateChat extends UiHttpApi.CommandService<CreateChat>()(
  '@app-template/application/ui/modules/core/chat/commands/CreateChat',
  {
    api: Api,
    args: { text: MessageString },
    client: ApiClient,
    endpoint: 'create',
    group: 'chats',
    invalidates: () => [ListChats],
    request: ({ text }) => ({ payload: { message: { text } } }),
  },
) {}
