import { Schema, Struct } from 'effect'

import {
  AssistantMessage,
  Chat,
  CompletedRun,
  Run,
  UserMessage,
} from '@app-template/application/chat/domain'

/**
 * Each Run serves its variant's own fields: the json variants leave a Run's `failure` and `usage`
 * off, so the provider's or SQS's text, which can hold request ids, key hints or the prompt, and
 * the reply's cost stay in the row.
 */
export const ApiRun = Schema.toTaggedUnion('status')(Run.json.annotate({ identifier: 'ApiRun' }))
export type ApiRun = typeof ApiRun.Type

/** The Run an assistant message was written by, always completed. */
export const ApiCompletedRun = CompletedRun.json.annotate({ identifier: 'ApiCompletedRun' })

/** A chat with its newest Run, from which a client derives its state. */
export const ApiChat = Chat.json
  .mapFields((fields) => Struct.assign(fields, { run: Schema.OptionFromNullOr(ApiRun) }))
  .annotate({ identifier: 'ApiChat' })
export type ApiChat = typeof ApiChat.Type

export const ApiUserMessage = UserMessage.json
  .mapFields((fields) => Struct.assign(fields, { run: ApiRun }))
  .annotate({ identifier: 'ApiUserMessage' })

export const ApiAssistantMessage = AssistantMessage.json
  .mapFields((fields) => Struct.assign(fields, { run: ApiCompletedRun }))
  .annotate({ identifier: 'ApiAssistantMessage' })

export const ApiMessage = Schema.Union([ApiUserMessage, ApiAssistantMessage]).annotate({
  identifier: 'ApiMessage',
})
