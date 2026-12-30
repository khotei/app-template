import { Effect, Layer, Schema } from 'effect'
import { Query } from 'effect/ui'

import { ChatId } from '@app-template/domain/chat'
import { ChatRepository, ListMessagesError } from '@app-template/ui/chat'
import { UiMessage } from '@app-template/ui/chat/domain'

/** A chat's messages, oldest first. */
export class ListMessages extends Query.Service<ListMessages>()(
  '@app-template/application/ui/headless/core/chat/queries/ListMessages',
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
