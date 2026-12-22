import { Context, Effect, Layer, Option, type Types } from 'effect'

import { UserLlmUsageMeter } from '@app-template/application/usage'
import { LlmUsagePurpose } from '@app-template/application/usage/domain'
import { Where } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { MessageText } from '#chat/domain/message/message.util'
import { ChatAssistant, type ChatAssistantPurpose } from '#chat/infra/adapters/chat-assistant.llm'
import { ChatRowMapper } from '#chat/infra/data/chat-row.mapper'
import { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRepository } from '#chat/infra/data/message.repository'
import { ChatRead } from '#chat/use-cases/chat-read'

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
      const first = yield* ChatRead.getMessage(messages, where)
      const proposed = yield* assistant.proposeTitle(MessageText.buildOpening(first.text)).pipe(
        meter.billTo({
          purpose: LlmUsagePurpose.make('title' satisfies ChatAssistantPurpose),
          userId: where.userId,
        }),
      )

      // Only the user's untitled chat takes the title, so a rename by the user always wins.
      const untitled = { id: where.chatId, title: Option.none(), userId: where.userId }
      const chat = yield* chats.selectOne(Where.encode(untitled)).pipe(
        Effect.flatMap((row) => ChatRowMapper.toChat(row)),
        Effect.flatMap((found) =>
          Effect.fromOption(found, () => new ChatNotFoundError({ id: where.chatId })),
        ),
      )
      const { row } = yield* SchemaRowCodec.makeUpdate(Chat)({
        id: chat.id,
        title: Option.some(proposed),
      })

      yield* chats.update(row, Where.encode(untitled))
    })

    return { title }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([ChatRepository.layer, MessageRepository.layer, UserLlmUsageMeter.layer]),
  )
}
