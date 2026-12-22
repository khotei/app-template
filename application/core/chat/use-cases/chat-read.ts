import { Effect } from 'effect'

import type { Chat, ChatNotFoundError } from '#chat/domain/chat/chat.model'
import type { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import type { ChatRepository } from '#chat/infra/data/chat.repository'
import type { MessageRepository } from '#chat/infra/data/message.repository'

/** A user's chat and message read by their keys, each absence its not-found failure. */
export class ChatRead {
  /** The chat `where` names, of its user, so none reads another's. */
  static readonly getChat = (
    chats: ChatRepository['Service'],
    where: Pick<Chat, 'id' | 'userId'>,
  ): Effect.Effect<Chat, ChatNotFoundError> => Effect.die(['todo', chats, where])

  /** The message `where` names in its chat, of its user, so none reads another's. */
  static readonly getMessage = (
    messages: MessageRepository['Service'],
    where: Pick<Message, 'chatId' | 'id' | 'userId'>,
  ): Effect.Effect<Message, MessageNotFoundError> => Effect.die(['todo', messages, where])
}
