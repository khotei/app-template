import type { Option } from 'effect'

import type { ChatCompacted } from '#chat/domain/chat-compacted/chat-compacted.model'
import type { Message } from '#chat/domain/message/message.model'

/**
 * A chat's context, what its reply sends the model: what its last compaction left, and the messages
 * from the head that keeps, every message of a chat never compacted.
 */
export interface ChatContext {
  readonly compacted: Option.Option<ChatCompacted>
  readonly messages: ReadonlyArray<Message>
}
