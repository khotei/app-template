import { Schema } from 'effect'

import { MessageId } from '#chat/domain/message/message.util'

/**
 * What a chat keeps of its context once compacted: `summary`, the latest summary of the
 * messages a reply no longer sends, and its head, the message its replies send from.
 */
export const ChatCompacted = Schema.Struct({
  headMessageId: MessageId,
  summary: Schema.String,
})
export type ChatCompacted = typeof ChatCompacted.Type
