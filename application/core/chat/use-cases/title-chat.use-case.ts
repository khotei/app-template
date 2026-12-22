import { Context, Effect, Layer, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'

import type { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { ChatAssistant } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'

/** The chat's first message, by its id, in the chat `chatId` names, of the user `userId` names. */
export type TitleChatWhere = Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

/** The assistant's failures, named through it, as a service imports no part of the kernel. */
type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['proposeTitle']>>

/** Titles an untitled chat from its first message. */
export class TitleChatUseCase extends Context.Service<
  TitleChatUseCase,
  {
    /**
     * Titles the user's chat from its first message, which `where` names by its id, chat and user
     * as the event does, while the chat is untitled; a message not found fails
     * `MessageNotFoundError`, and a chat found titled or gone when the title is written
     * `ChatNotFoundError`.
     */
    readonly title: (
      where: TitleChatWhere,
    ) => Effect.Effect<void, ChatAssistantError | ChatNotFoundError | MessageNotFoundError>
  }
>()('@app-template/application/core/chat/use-cases/TitleChatUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter

    const title = Effect.fn('TitleChatUseCase.title')(function* (where: TitleChatWhere) {
      return yield* Effect.die(['todo', where, chats, messages, assistant, meter])
    })

    return { title }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatRepository.layer, MessageRepository.layer, UserLlmUsageMeter.layer]),
  )
}
