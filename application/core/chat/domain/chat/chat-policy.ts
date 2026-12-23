import { Option } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'

/** What a chat's values say of it. */
export class ChatPolicy {
  /** True while no ask has reached the chat: every user message starts a Run, so none is newest. */
  static readonly isNew = (chat: Pick<Chat, 'run'>): boolean => Option.isNone(chat.run)
}
