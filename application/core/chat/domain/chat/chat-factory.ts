import { Option } from 'effect'

import type { Minted } from '@app-template/packages/schema'

import { Chat } from '#chat/domain/chat/chat.model'

/** New chats, each handed its id and times as `minted`. It checks nothing and stores nothing. */
export class ChatFactory {
  /** The user's new chat: untitled, its context never cut. */
  static readonly createChat = (
    { userId }: Pick<Chat, 'userId'>,
    minted: Minted<typeof Chat>,
  ): Chat => new Chat({ ...minted, context: Option.none(), title: Option.none(), userId })
}
