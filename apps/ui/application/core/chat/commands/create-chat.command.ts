import { Effect, Layer } from 'effect'
import { Command } from 'effect/ui'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageText } from '#chat/domain/message/message.util'
import { ChatRepository, CreateChatError } from '#chat/infra/chat.repository'

/** Makes a chat of its first question and answers the chat's id. */
export class CreateChat extends Command.Service<CreateChat>()(
  '@app-template/apps/ui/application/core/chat/commands/CreateChat',
  {
    args: { text: MessageText },
    error: CreateChatError,
    success: ChatId,
  },
) {
  static readonly layerNoDeps = CreateChat.toLayer(
    Effect.gen(function* () {
      const { create } = yield* ChatRepository

      return create
    }),
  )
  static readonly layer = CreateChat.layerNoDeps.pipe(Layer.provide(ChatRepository.layer))
}
