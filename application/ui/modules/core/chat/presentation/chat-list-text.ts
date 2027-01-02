import { Option } from 'effect'

import type { UiChat } from '#chat/domain/chat/chat.model'
import type { ChatRowReply } from '#chat/presentation/chat-row-presentation.logic'
import { ChatText } from '#chat/presentation/chat-text'

const replies = {
  failed: ChatText.replyFailed,
  none: '',
  replying: ChatText.buildNews('replying'),
} as const satisfies Record<ChatRowReply, string>

/** What a user reads of the list of their chats. */
export class ChatListText {
  /** What a screen reader calls the list. */
  static readonly label = 'Your chats'

  static readonly loading = 'Loading your chats…'

  static readonly empty = 'No chats yet'

  /** What stands under `empty`. */
  static readonly start = 'Your first question starts one.'

  static readonly unavailable = 'Your chats could not be read.'

  /** What stands under the chats read when a page of older ones was not. */
  static readonly olderUnavailable = 'Older chats could not be read.'

  /** What stands where the list would when a bug broke it. */
  static readonly broken = 'The chat list broke.'

  /** A chat's title, or the words in the place of one it has not. */
  static readonly buildTitle = (title: UiChat['title']): string =>
    Option.getOrElse(title, () => 'Untitled chat')

  /** The name of the mark a row has for its newest reply; empty where it has none. */
  static readonly buildReply = (reply: ChatRowReply): string => replies[reply]
}
