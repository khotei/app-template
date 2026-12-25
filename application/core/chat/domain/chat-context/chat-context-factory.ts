import { Array as Arr } from 'effect'

import type { ChatContext } from '#chat/domain/chat-context/chat-context.model'
import type { Message } from '#chat/domain/message/message.model'

/** A chat's context as a cut leaves it. */
export class ChatContextFactory {
  /** The context a reply sends from the first message that `remain`s, opened by `compacted`. */
  static readonly createChatContext = (
    remain: Arr.NonEmptyReadonlyArray<Pick<Message, 'id'>>,
    compacted: string,
  ): ChatContext => ({ compacted, headMessageId: Arr.headNonEmpty(remain).id })
}
