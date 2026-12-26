import { Schema } from 'effect'

/** The chats the page starts with. A closed set: no lesson makes or deletes a chat. */
export const ChatId = Schema.Literals(['c1', 'c2', 'c3'])
export type ChatId = typeof ChatId.Type

/** The work of answering one ask, as the api keeps it: `reply` is ready at `endsAt`, in ms. */
export const Run = Schema.Struct({
  ask: Schema.String,
  endsAt: Schema.Number,
  reply: Schema.String,
})
export type Run = typeof Run.Type

/** A chat as the page reads it: a Run has no `reply` while the assistant is at work on it. */
export const ChatView = Schema.Struct({
  runs: Schema.Array(
    Schema.Struct({
      ask: Schema.String,
      reply: Schema.OptionFromNullOr(Schema.String),
    }),
  ),
  title: Schema.String,
})
export type ChatView = typeof ChatView.Type

/** A chat as the search lists it. */
export const FoundChat = Schema.Struct({ id: ChatId, title: Schema.String })
export type FoundChat = typeof FoundChat.Type
