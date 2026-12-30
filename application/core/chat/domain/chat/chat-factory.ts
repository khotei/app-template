import { Effect, Option, type Types } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import { Chat } from '#chat/domain/chat/chat.model'

/** Chats, new or changed. It checks nothing and stores nothing. */
export class ChatFactory {
  /** The id and times of a new chat, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(Chat)

  /**
   * A chat of `fields`: a new one's, whose id and times are generated, or a whole chat with one
   * replaced, which keeps its own. Given no `compacted` it was never compacted.
   */
  static readonly buildChat = (
    fields: Types.Simplify<
      Partial<Pick<Chat, 'compacted' | 'createdAt' | 'id' | 'run' | 'updatedAt'>> &
        Pick<Chat, 'title' | 'userId'>
    >,
  ): Effect.Effect<Chat> =>
    ChatFactory.generateFields.pipe(
      Effect.map((generated) => new Chat({ compacted: Option.none(), ...generated, ...fields })),
    )
}
