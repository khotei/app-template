import type { RequireAtLeastOne } from 'type-fest'

import { Option } from 'effect'

import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import type { Chat, ChatTitle } from '#chat/domain/chat/chat.model'

/** What an update writes: the fields of a chat it changes, never its id, which the where names. */
export type ChatSet = RequireAtLeastOne<Pick<Chat, 'context' | 'title'>>

/** What a chat's update stores, named for the act that changes the chat. */
export class ChatFactory {
  static readonly title = (title: ChatTitle): ChatSet => ({ title: Option.some(title) })

  static readonly cut = (context: ChatContext): ChatSet => ({ context: Option.some(context) })
}
