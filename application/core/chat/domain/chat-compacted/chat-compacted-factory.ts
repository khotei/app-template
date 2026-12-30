import { Array as Arr } from 'effect'

import type { ChatCompacted } from '#chat/domain/chat-compacted/chat-compacted.model'
import type { Message } from '#chat/domain/message/message.model'

/** What a compaction leaves of a chat's context. */
export class ChatCompactedFactory {
  /** `text`, a summary, with the first message that `remain`s as the head a reply sends from. */
  static readonly buildChatCompacted = (
    remain: Arr.NonEmptyReadonlyArray<Pick<Message, 'id'>>,
    text: string,
  ): ChatCompacted => ({ headMessageId: Arr.headNonEmpty(remain).id, text })
}
