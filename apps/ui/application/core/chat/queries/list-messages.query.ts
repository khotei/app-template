import { Effect, Layer, Schema } from 'effect'
import { Query } from 'effect/ui'

import { ChatId } from '#chat/domain/chat/chat.util'
import { Message } from '#chat/domain/message/message.model'
import { ChatRepository, ListMessagesError } from '#chat/infra/chat.repository'

/** A chat's messages, oldest first. */
export class ListMessages extends Query.Service<ListMessages>()(
  '@app-template/apps/ui/application/core/chat/queries/ListMessages',
  {
    args: { chatId: ChatId },
    error: ListMessagesError,
    staleTime: 0,
    success: Schema.Array(Message),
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
