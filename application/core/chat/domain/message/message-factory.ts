import { Struct, type Types } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { Message } from '#chat/domain/message/message.model'
import type { StartedRun } from '#chat/domain/run/run.model'

/**
 * What a new message of the author `A` is made of: its variant's insert fields but those minted
 * there, its author a literal, so the insert answers that author's fields.
 */
export type MessageFields<A extends Message['author'] = Message['author']> = {
  readonly [K in A]: Types.Simplify<
    Omit<(typeof Message.cases)[K]['insert']['~type.make.in'], 'author' | 'createdAt' | 'id'> &
      Pick<(typeof Message.cases)[K]['Type'], 'author'>
  >
}[A]

/** What a new message is made of, its id and times minted by its insert variant. */
export class MessageFactory {
  static readonly ask = (
    chat: Pick<Chat, 'id' | 'userId'>,
    text: string,
  ): MessageFields<'user'> => ({
    author: 'user',
    chatId: chat.id,
    text,
    userId: chat.userId,
  })

  static readonly reply = (
    started: Pick<StartedRun, 'chatId' | 'userId'>,
    text: string,
  ): MessageFields<'assistant'> => ({
    ...Struct.pick(started, ['chatId', 'userId']),
    author: 'assistant',
    text,
  })
}
