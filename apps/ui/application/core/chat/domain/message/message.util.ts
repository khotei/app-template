import { Effect, Schema } from 'effect'

export const MessageId = Schema.String.check(Schema.isUUID()).pipe(Schema.brand('MessageId'))
export type MessageId = typeof MessageId.Type

/** The text of a user's message, held to the bounds the api takes it by. */
export const MessageText = Schema.String.check(
  Schema.makeFilter((text) => Effect.runSync(Effect.die(['todo', text]))),
).pipe(Schema.brand('MessageText'))
export type MessageText = typeof MessageText.Type

export class MessageLength {
  /** Whether a text is longer than `MessageText` takes, by the same count. */
  static readonly isOver = (text: string): boolean => Effect.runSync(Effect.die(['todo', text]))
}
