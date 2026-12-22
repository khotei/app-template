import { Schema } from 'effect'

import { MessageId } from '#chat/domain/message/message.util'

/**
 * What a chat keeps of its context once compacted: `compacted`, the latest summary of the
 * messages a reply no longer sends, and its head, the message its replies send from.
 */
export const ChatContext = Schema.Struct({
  compacted: Schema.String,
  headMessageId: MessageId,
})
export type ChatContext = typeof ChatContext.Type
