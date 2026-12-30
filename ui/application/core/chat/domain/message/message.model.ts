import { Schema, Struct } from 'effect'

import { AssistantMessage, CompletedRun, RunStatus, UserMessage } from '@app-template/domain/chat'

export const UiUserMessage = UserMessage.json.mapFields(({ author, id, text }) => ({
  author,
  id,
  /** Its newest Run. */
  run: Schema.Struct({ status: RunStatus }),
  text,
}))
export type UiUserMessage = typeof UiUserMessage.Type

export const UiAssistantMessage = AssistantMessage.json.mapFields(({ author, id, text }) => ({
  author,
  id,
  run: CompletedRun.json.mapFields(Struct.pick(['status'])),
  text,
}))

/**
 * The domain's message of the fields an interface shows. What the api answers holds them all, so
 * it is one as it comes.
 */
export const UiMessage = Schema.toTaggedUnion('author')(
  Schema.Union([UiUserMessage, UiAssistantMessage]),
)
export type UiMessage = typeof UiMessage.Type
