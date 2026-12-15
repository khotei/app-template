import { type Chat, ChatState } from '@app-template/application/chat/domain'
import type { ApiChat } from '@app-template/rest-api'

/** A chat's wire shape. */
export class ChatMapper {
  /** A chat on the wire: its fields with the state its newest Run gives it. */
  static readonly build = (chat: Chat): ApiChat => ({
    ...chat,
    state: ChatState.build(chat.run),
  })
}
