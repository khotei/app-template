import { DateTime, Match, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { UiHttpApi } from 'effect/ui'

import { Api } from '@app-template/api/rest'
import { ChatId } from '@app-template/domain/chat'

import { ApiClient } from '#api-client'
import { changeWait, ChatReadPolicy, failedReadWait } from '#chat/domain/chat/chat-read-policy'

/** A chat, read again by itself for as long as its reply or its title is still to come. */
export class GetChat extends UiHttpApi.QueryService<GetChat>()(
  '@app-template/application/ui/modules/core/chat/queries/GetChat',
  {
    api: Api,
    args: {
      /**
       * When the list this read follows was read, `ChatListPresentationPolicy.findOwnReads`. Each
       * read of the list from its first page on thus has the chat asked anew, so that its answer is
       * the later one, and one that ended starts again. A page of older chats changes no `after`:
       * the reads of the chats before it go on.
       */
      after: Schema.DateTimeUtc,
      chatId: ChatId,
    },
    client: ApiClient,
    endpoint: 'get',
    group: 'chats',
    refetchInterval: (result) =>
      AsyncResult.matchWithError(result, {
        onDefect: () => undefined,
        onError: (error) =>
          Match.valueTags(error, {
            ChatNotFoundError: () => undefined,
            HttpApiClientError: () => failedReadWait,
            IdentityUnknownError: () => undefined,
            RequestInvalidError: () => failedReadWait,
          }),
        onInitial: () => undefined,
        onSuccess: ({ timestamp, value }) =>
          ChatReadPolicy.isChangeAwaited(value, DateTime.makeUnsafe(timestamp))
            ? changeWait
            : undefined,
      }),
    request: ({ chatId }) => ({ params: { chatId } }),
    staleTime: 0,
  },
) {}
