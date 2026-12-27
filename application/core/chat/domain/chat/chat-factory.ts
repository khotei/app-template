import { Option, type Types } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import { Chat } from '#chat/domain/chat/chat.model'

/** Chats, new or changed. It checks nothing and stores nothing. */
export class ChatFactory {
  /** The id and times of a new chat, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(Chat)

  /**
   * A chat of `fields`: a new one's, or those of a chat with one replaced. Given no title it is
   * untitled, given no context it was never cut.
   */
  static readonly buildChat = (
    fields: Types.Simplify<
      Partial<Pick<Chat, 'context' | 'run' | 'title'>> &
        Pick<Chat, 'createdAt' | 'id' | 'updatedAt' | 'userId'>
    >,
  ): Chat => new Chat({ context: Option.none(), title: Option.none(), ...fields })
}
