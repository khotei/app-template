import { Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'

import { ChatFactory } from '#chat/domain/chat/chat-factory'
import { ChatPolicy } from '#chat/domain/chat/chat-policy'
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
     * as the event does; a chat titled already, or during the ask, keeps its title. A message not
     * found, as when its chat was deleted, fails `MessageNotFoundError`, and a chat gone since the
     * message was read `ChatNotFoundError`.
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

    /** The user's chat as stored now, none once it has a title; a chat gone fails. */
    const getUntitled = (where: Pick<TitleChatWhere, 'chatId' | 'userId'>) =>
      chats
        .getOne({ id: where.chatId, userId: where.userId })
        .pipe(
          Effect.map((chat) => Option.liftPredicate(chat, (read) => ChatPolicy.isUntitled(read))),
        )

    const title = Effect.fn('TitleChatUseCase.title')(function* (where: TitleChatWhere) {
      const first = yield* messages.getOne({
        chatId: where.chatId,
        id: where.id,
        userId: where.userId,
      })

      const found = yield* getUntitled(where)
      if (Option.isSome(found)) {
        // Only an untitled chat is worth the billed ask.
        const proposed = yield* assistant.proposeTitle(MessageText.buildOpening(first.text)).pipe(
          meter.billTo({
            purpose: LlmUsagePurpose.make('title' satisfies ChatAssistantPurpose),
            userId: where.userId,
          }),
        )

        // Read again, as the user or a reply may have changed the chat during the ask.
        const untitled = yield* getUntitled(where)
        if (Option.isSome(untitled)) {
          // Written only while still untitled, so a rename by the user always wins.
          const titled = yield* ChatFactory.buildChat({
            ...untitled.value,
            title: Option.some(proposed),
          })
          yield* chats.update(titled, { title: Option.none() })
        }
      }
    })

    return { title }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatRepository.layer, MessageRepository.layer, UserLlmUsageMeter.layer]),
  )
}
