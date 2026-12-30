import { Effect, Layer } from 'effect'
import { Command } from 'effect/ui'

import { ChatId } from '@app-template/domain/chat'
import { ChatRepository, CreateChatError } from '@app-template/ui/chat'
import { MessageString } from '@app-template/ui/chat/domain'

/** Makes a chat of its first question and answers the chat's id. */
export class CreateChat extends Command.Service<CreateChat>()(
  '@app-template/application/ui/headless/core/chat/commands/CreateChat',
  {
    args: { text: MessageString },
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
