import { Struct, type Types } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import type { StartedRun } from '#chat/domain/run/run.model'

/** What a user's new message is made of: the keys its insert variant takes, its author too. */
export type UserMessageFields = Types.Simplify<
  Pick<UserMessage, 'author' | 'chatId' | 'text' | 'userId'>
>

/** What an assistant's new message is made of: the keys its insert variant takes, its author too. */
export type AssistantMessageFields = Types.Simplify<
  Pick<AssistantMessage, 'author' | 'chatId' | 'text' | 'userId'>
>

/** What a new message is made of, its id and times minted by its insert variant. */
export class MessageFactory {
  static readonly ask = (chat: Pick<Chat, 'id' | 'userId'>, text: string): UserMessageFields => ({
    author: 'user',
    chatId: chat.id,
    text,
    userId: chat.userId,
  })

  static readonly reply = (
    started: Pick<StartedRun, 'chatId' | 'userId'>,
    text: string,
  ): AssistantMessageFields => ({
    ...Struct.pick(started, ['chatId', 'userId']),
    author: 'assistant',
    text,
  })
}
