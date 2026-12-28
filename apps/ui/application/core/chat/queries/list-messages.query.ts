import { Effect, Layer, Schema } from 'effect'
import { Query } from 'effect/ui'

import { ApiError } from '@app-template/ui-kernel/api-client'
import { IdentityUnknownError } from '@app-template/ui/identity/domain'

import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { Message } from '#chat/domain/message/message.model'
import { ChatRepository } from '#chat/infra/chat.repository'

/** What a read of a chat's messages ends in. */
export const ListMessagesError = Schema.Union([ApiError, ChatNotFoundError, IdentityUnknownError])
export type ListMessagesError = typeof ListMessagesError.Type

/** A chat's messages, read again while a reply is to come, and after a failure that may pass. */
export class ListMessages extends Query.Service<ListMessages>()(
  '@app-template/apps/ui/application/core/chat/queries/ListMessages',
  {
    args: { chatId: ChatId },
    error: ListMessagesError,
    refetchInterval: (result) => Effect.runSync(Effect.die(['todo', result])),
    // A chat opened again is read again.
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
