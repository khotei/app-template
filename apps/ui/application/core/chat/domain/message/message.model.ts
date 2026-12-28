import { Schema } from 'effect'

import { MessageId } from '#chat/domain/message/message.util'
import { RunStatus } from '#chat/domain/run/run.model'

export class UserMessage extends Schema.TaggedClass<UserMessage>()('UserMessage', {
  id: MessageId,
  /** The status of its newest Run. */
  runStatus: RunStatus,
  text: Schema.String,
}) {}

export class AssistantMessage extends Schema.TaggedClass<AssistantMessage>()('AssistantMessage', {
  id: MessageId,
  text: Schema.String,
}) {}

export const Message = Schema.Union([UserMessage, AssistantMessage])
export type Message = typeof Message.Type
