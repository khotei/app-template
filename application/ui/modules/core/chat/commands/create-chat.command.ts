import { Effect, Layer } from 'effect'
import { Command } from 'effect/ui'

import { ChatId } from '@app-template/domain/chat'

import { MessageString } from '#chat/domain/message/message.util'
import { ChatRepository, CreateChatError } from '#chat/infra/chat.repository'
import { GetChat } from '#chat/queries/get-chat.query'
import { ListChats } from '#chat/queries/list-chats.query'

/** Makes a chat of its first question and answers the chat's id. */
export class CreateChat extends Command.Service<CreateChat>()(
  '@app-template/application/ui/modules/core/chat/commands/CreateChat',
  {
    args: { text: MessageString },
    error: CreateChatError,
    invalidates: () => [GetChat, ListChats],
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
