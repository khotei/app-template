import { Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import type { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { MessageText } from '#chat/domain/message/message.util'
import {
  ChatAssistant,
  type ChatAssistantError,
  type ChatAssistantPurpose,
} from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'

/**
 * The chat's first message, by its id, in the chat `chatId` names, of the user `userId` names: the
 * where of its read.
 */
export type TitleChatWhere = Types.Simplify<Pick<Message, 'chatId' | 'id' | 'userId'>>

/** Titles an untitled chat from its first message. */
export class TitleChatUseCase extends Context.Service<
  TitleChatUseCase,
  {
    /**
     * Titles the user's chat from its first message, which `where` names by its id, chat and user
     * as the event does, while the chat is untitled; a message not found, as when its chat was
     * deleted, fails `MessageNotFoundError`, and a chat titled, or gone since the message was read,
     * `ChatNotFoundError`.
     */
    readonly title: (
      where: TitleChatWhere,
    ) => Effect.Effect<
      void,
      ChatAssistantError<'proposeTitle'> | ChatNotFoundError | MessageNotFoundError
    >
  }
>()('@app-template/application/core/chat/use-cases/TitleChatUseCase', {
  make: Effect.gen(function* () {
    const chats = yield* ChatRepository
    const messages = yield* MessageRepository
    const assistant = yield* ChatAssistant
    const meter = yield* UserLlmUsageMeter

    const title = Effect.fn('TitleChatUseCase.title')(function* (where: TitleChatWhere) {
      const first = yield* messages.getOne({
        chatId: where.chatId,
        id: where.id,
        userId: where.userId,
      })

      // Only the user's untitled chat takes the title, so a rename by the user always wins.
      const untitled = { title: Option.none() }
      /*
       * Reads anew each time it runs: before the billed ask, so a chat already titled is billed
       * nothing, and right before the write, as the chat may change during the ask.
       */
      const getUntitledChat = chats.getOne({ ...untitled, id: where.chatId, userId: where.userId })

      yield* getUntitledChat
      const proposed = yield* assistant.proposeTitle(MessageText.buildOpening(first.text)).pipe(
        meter.billTo({
          purpose: LlmUsagePurpose.make('title' satisfies ChatAssistantPurpose),
          userId: where.userId,
        }),
      )

      const chat = yield* getUntitledChat
      const titled = yield* ChatFactory.buildChat({ ...chat, title: Option.some(proposed) })
      yield* chats.update(titled, untitled)
    })

    return { title }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatRepository.layer, MessageRepository.layer, UserLlmUsageMeter.layer]),
  )
}
