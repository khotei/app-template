import { Struct, type Types } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { AssistantMessage, UserMessage } from '#chat/domain/message/message.model'
import type { StartedRun } from '#chat/domain/run/run.model'

/** What a user's new message is made of: the keys its insert variant takes. */
export type UserMessageInput = Types.Simplify<Pick<UserMessage, 'chatId' | 'text' | 'userId'>>

/** What an assistant's new message is made of: the keys its insert variant takes. */
export type AssistantMessageInput = Types.Simplify<
  Pick<AssistantMessage, 'chatId' | 'text' | 'userId'>
>

/** What a new message is made of, its id and times minted by its insert variant. */
export class MessageFactory {
  static readonly ask = (chat: Pick<Chat, 'id' | 'userId'>, text: string): UserMessageInput => ({
    chatId: chat.id,
    text,
    userId: chat.userId,
  })

  static readonly reply = (
    started: Pick<StartedRun, 'chatId' | 'userId'>,
    text: string,
  ): AssistantMessageInput => ({ ...Struct.pick(started, ['chatId', 'userId']), text })
}
