import { Effect, Layer, Match, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Query } from 'effect/ui'

import { ChatId } from '@app-template/domain/chat'

import { changeWait, ChatReadPolicy, failedReadWait } from '#chat/domain/chat/chat-read-policy'
import { UiChat } from '#chat/domain/chat/chat.model'
import { ChatRepository, GetChatError } from '#chat/infra/chat.repository'

/** A chat, read again by itself for as long as its reply or its title is still to come. */
export class GetChat extends Query.Service<GetChat>()(
  '@app-template/application/ui/modules/core/chat/queries/GetChat',
  {
    args: {
      /**
       * When the page this read follows was read. Each read of a page thus has the chat asked anew,
       * so that its answer is the later one, and one that ended starts again.
       */
      after: Schema.DateTimeUtc,
      chatId: ChatId,
    },
    error: GetChatError,
    refetchInterval: (result) =>
      Option.match(AsyncResult.error(result), {
        onNone: () =>
          Option.exists(AsyncResult.value(result), (chat) => ChatReadPolicy.isChangeAwaited(chat))
            ? changeWait
            : undefined,
        onSome: (error) =>
          Match.valueTags(error, {
            ChatNotFoundError: () => undefined,
            HttpClientError: () => failedReadWait,
            IdentityUnknownError: () => undefined,
            RequestInvalidError: () => failedReadWait,
            SchemaError: () => failedReadWait,
          }),
      }),
    staleTime: 0,
    success: UiChat,
  },
) {
  static readonly layerNoDeps = GetChat.toLayer(
    Effect.gen(function* () {
      const { get } = yield* ChatRepository

      return ({ chatId }) => get({ id: chatId })
    }),
  )
  static readonly layer = GetChat.layerNoDeps.pipe(Layer.provide(ChatRepository.layer))
}
