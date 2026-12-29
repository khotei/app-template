import { Array as Arr, Schema, String as Str } from 'effect'

export const MessageId = Schema.String.check(Schema.isUUID()).pipe(Schema.brand('MessageId'))
export type MessageId = typeof MessageId.Type

/** The longest a message may be, in code points. */
export const maxMessageLength = 20_000

/** The text of a user's message, held to the bounds the api takes it by. */
export const MessageString = Schema.String.check(
  Schema.isPattern(/^[^\0]*$/u),
  Schema.makeFilter((text) => Str.isNonEmpty(Str.trim(text))),
  // In code points, not in UTF-16 units.
  Schema.isMaxCodePoints(maxMessageLength),
).pipe(Schema.brand('MessageString'))
export type MessageString = typeof MessageString.Type

export class MessageLength {
  /** The length of a text by the count `MessageString` is held to. */
  static readonly build = (text: string): number => Arr.fromIterable(text).length

  /** Whether a text is longer than `MessageString` takes. */
  static readonly isOver = (text: string): boolean => MessageLength.build(text) > maxMessageLength
}
