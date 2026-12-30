import { Array as Arr, Schema, String as Str } from 'effect'

export const MessageId = Schema.String.check(Schema.isUUID()).pipe(Schema.brand('MessageId'))
export type MessageId = typeof MessageId.Type

const maxLength = 20_000

/** The text of a user's message, held to the bounds the api takes it by. */
export const MessageString = Schema.String.check(
  Schema.isPattern(/^[^\0]*$/u),
  Schema.makeFilter((text) => Str.isNonEmpty(Str.trim(text))),
  // In code points, not in UTF-16 units.
  Schema.isMaxCodePoints(maxLength),
).pipe(Schema.brand('MessageString'))
export type MessageString = typeof MessageString.Type

export class MessageLength {
  /** Whether a text is longer than `MessageString` takes, by the same count. */
  static readonly isOver = (text: string) => Arr.fromIterable(text).length > maxLength
}
