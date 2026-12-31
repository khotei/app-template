import { Schema, Struct } from 'effect'

import {
  AssistantMessage,
  Chat,
  ChatId,
  ChatTitle,
  CompletedRun,
  maxMessageLength,
  MessageId,
  Run,
  UserMessage,
} from '@app-template/domain/chat'

/**
 * Each Run serves its variant's own fields: the json variants leave a Run's `failure` and `usage`
 * off, so the provider's or SQS's text, which can hold request ids, key hints or the prompt, and
 * the reply's cost stay in the row.
 */
export const ApiRun = Schema.toTaggedUnion('status')(Run.json.annotate({ identifier: 'ApiRun' }))

/** The Run an assistant message was written by, always completed. */
const ApiCompletedRun = CompletedRun.json.annotate({ identifier: 'ApiCompletedRun' })

/** A chat with its newest Run, from which a client derives its state. */
export const ApiChat = Chat.json
  .mapFields((fields) => Struct.assign(fields, { run: Schema.OptionFromNullOr(ApiRun) }))
  .annotate({ identifier: 'ApiChat' })

/** A page of a user's chats, and the `cursor` that asks for the next one, null after the last. */
export const ApiChatPage = Schema.Struct({
  items: Schema.Array(ApiChat),
  nextCursor: Schema.OptionFromNullOr(ChatId),
}).annotate({ identifier: 'ApiChatPage' })

/** A chat's title as a request gives it, trimmed before it is checked. */
export const ApiChatTitle = Schema.Trim.pipe(Schema.decodeTo(ChatTitle))

export const ApiUserMessage = UserMessage.json
  .mapFields((fields) => Struct.assign(fields, { run: ApiRun }))
  .annotate({ identifier: 'ApiUserMessage' })

/** What a request says of a user's message. */
export const ApiUserMessageFields = Schema.Struct({
  // In code points, not in UTF-16 units.
  text: UserMessage.fields.text.check(Schema.isMaxCodePoints(maxMessageLength)),
})

const ApiAssistantMessage = AssistantMessage.json
  .mapFields((fields) => Struct.assign(fields, { run: ApiCompletedRun }))
  .annotate({ identifier: 'ApiAssistantMessage' })

export const ApiMessage = Schema.toTaggedUnion('author')(
  Schema.Union([ApiUserMessage, ApiAssistantMessage]).annotate({ identifier: 'ApiMessage' }),
)

/** A page of a chat's messages, and the `cursor` that asks for the next one, null after the last. */
export const ApiMessagePage = Schema.Struct({
  items: Schema.Array(ApiMessage),
  nextCursor: Schema.OptionFromNullOr(MessageId),
}).annotate({ identifier: 'ApiMessagePage' })
