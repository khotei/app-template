import { pipe, Schema, String as Str } from 'effect'

/** The chats the page starts with. A closed set: no lesson makes or deletes a chat. */
export const ChatId = Schema.Literals(['c1', 'c2', 'c3'])
export type ChatId = typeof ChatId.Type

/** What an ask says: any text but spaces alone. */
export const AskText = Schema.String.check(
  Schema.makeFilter((text) => pipe(text, Str.trim, Str.isNonEmpty), {
    expected: 'a string with a non-whitespace character',
  }),
)

/** The work of answering one ask, as the api keeps it: `reply` is ready at `endsAt`, in ms. */
export interface Run {
  readonly ask: string
  readonly endsAt: number
  readonly reply: string
}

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

/** An ask refused: the assistant is still at work on the chat's last one. */
export class RunActiveError extends Schema.TaggedError<RunActiveError>()(
  'RunActiveError',
  { chatId: ChatId },
  { httpApiStatus: 409 },
) {
  override get message() {
    return `the assistant is still at work on chat ${this.chatId}`
  }
}
