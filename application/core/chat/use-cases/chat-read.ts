import { Effect } from 'effect'

import { Where } from '@app-template/kernel/data'

import { type Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { type Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { ChatRowMapper } from '#chat/infra/data/chat-row.mapper'
import type { ChatRepository } from '#chat/infra/data/chat.repository'
import { MessageRowMapper } from '#chat/infra/data/message-row.mapper'
import type { MessageRepository } from '#chat/infra/data/message.repository'

/** A user's chat and message read by their keys, each absence its not-found failure. */
export class ChatRead {
  /** The chat `where` names, of its user, so none reads another's. */
  static readonly getChat = (
    chats: ChatRepository['Service'],
    where: Pick<Chat, 'id' | 'userId'>,
  ): Effect.Effect<Chat, ChatNotFoundError> =>
    chats.selectOne(Where.encode(where)).pipe(
      Effect.flatMap((row) => ChatRowMapper.toChat(row)),
      Effect.flatMap((found) =>
        Effect.fromOption(found, () => new ChatNotFoundError({ id: where.id })),
      ),
    )

  /** The message `where` names in its chat, of its user, so none reads another's. */
  static readonly getMessage = (
    messages: MessageRepository['Service'],
    where: Pick<Message, 'chatId' | 'id' | 'userId'>,
  ): Effect.Effect<Message, MessageNotFoundError> =>
    messages.selectOne(Where.encode(where)).pipe(
      Effect.flatMap((row) => MessageRowMapper.toMessage(row)),
      Effect.flatMap((found) =>
        Effect.fromOption(found, () => new MessageNotFoundError({ id: where.id })),
      ),
    )
}
