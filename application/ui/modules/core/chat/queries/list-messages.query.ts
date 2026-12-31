import { Effect, Layer, Schema } from 'effect'
import { Query } from 'effect/ui'

import { ChatId } from '@app-template/domain/chat'

import { UiMessage } from '#chat/domain/message/message.model'
import { ChatRepository, ListMessagesError } from '#chat/infra/chat.repository'

/** A chat's messages, oldest first. */
export class ListMessages extends Query.Service<ListMessages>()(
  '@app-template/application/ui/modules/core/chat/queries/ListMessages',
  {
    args: { chatId: ChatId },
    error: ListMessagesError,
    staleTime: 0,
    success: Schema.Array(UiMessage),
  },
) {
  static readonly layerNoDeps = ListMessages.toLayer(
    Effect.gen(function* () {
      const { listMessages } = yield* ChatRepository

      return listMessages
    }),
  )
  static readonly layer = ListMessages.layerNoDeps.pipe(Layer.provide(ChatRepository.layer))
}
