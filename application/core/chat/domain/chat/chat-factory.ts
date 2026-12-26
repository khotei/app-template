import { Option } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import { Chat } from '#chat/domain/chat/chat.model'

/** New chats, each handed what `generateFields` generates. It checks nothing and stores nothing. */
export class ChatFactory {
  /** The id and times of a new chat, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(Chat)

  /** The user's new chat: untitled, its context never cut. */
  static readonly createChat = (
    { userId }: Pick<Chat, 'userId'>,
    generated: Pick<Chat, 'createdAt' | 'id' | 'updatedAt'>,
  ): Chat => new Chat({ ...generated, context: Option.none(), title: Option.none(), userId })
}
