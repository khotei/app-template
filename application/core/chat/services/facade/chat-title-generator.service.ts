import { Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'

import { ChatAssistant, type ChatAssistantPurpose } from '#chat/adapters/chat-assistant.llm'
import type { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { MessageText } from '#chat/domain/message/message.util'
import { ChatStore } from '#chat/services/chat/chat-store.service'
import { MessageStore } from '#chat/services/message/message-store.service'

/** The chat's first message, by its id, in the chat `chatId` names, of the user `userId` names. */
export type TitleChatWhere = Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

/** The assistant's failures, named through it, as a service imports no part of the kernel. */
type ChatAssistantError = Effect.Error<ReturnType<ChatAssistant['Service']['proposeTitle']>>

/** Titles an untitled chat from its first message. */
export class ChatTitleGenerator extends Context.Service<
  ChatTitleGenerator,
  {
    /**
     * Titles the user's chat from its first message, which `where` names by its id, chat and user
     * as the event does, while the chat is untitled; a message not found fails
     * `MessageNotFoundError`, and a chat found titled or gone when `ChatStore.update` reads it
     * `ChatNotFoundError`.
     */
    readonly title: (
      where: TitleChatWhere,
    ) => Effect.Effect<void, ChatAssistantError | ChatNotFoundError | MessageNotFoundError>
  }
>()('@app-template/application/core/chat/services/facade/ChatTitleGenerator', {
  make: Effect.gen(function* () {
    const chats = yield* ChatStore
    const messages = yield* MessageStore
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter

    const title = Effect.fn('ChatTitleGenerator.title')(function* (where: TitleChatWhere) {
      const first = yield* messages.getOne(where)
      const proposed = yield* assistant.proposeTitle(MessageText.buildOpening(first.text)).pipe(
        meter.billTo({
          purpose: LlmUsagePurpose.make('title' satisfies ChatAssistantPurpose),
          userId: where.userId,
        }),
      )

      // Only the user's untitled chat takes the title, so a rename by the user always wins.
      yield* chats.update(
        { title: Option.some(proposed) },
        { id: where.chatId, title: Option.none(), userId: where.userId },
      )
    })

    return { title }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatStore.layer, MessageStore.layer, UserLlmUsageMeter.layer]),
  )
}
