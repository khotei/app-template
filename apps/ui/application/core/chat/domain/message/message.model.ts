import { Schema } from 'effect'

import { MessageId } from '#chat/domain/message/message.util'
import { RunStatus } from '#chat/domain/run/run.model'

export class UserMessage extends Schema.Class<UserMessage, { readonly brand: unique symbol }>(
  'UserMessage',
)({
  author: Schema.tag('user'),
  id: MessageId,
  /** The status of its newest Run. */
  runStatus: RunStatus,
  text: Schema.String,
}) {}

export class AssistantMessage extends Schema.Class<
  AssistantMessage,
  { readonly brand: unique symbol }
>('AssistantMessage')({
  author: Schema.tag('assistant'),
  id: MessageId,
  text: Schema.String,
}) {}

export const Message = Schema.Union([UserMessage, AssistantMessage]).pipe(
  Schema.toTaggedUnion('author'),
)
export type Message = typeof Message.Type
