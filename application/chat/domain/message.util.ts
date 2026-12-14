import { pipe, String as Str } from 'effect'

import { SchemaId } from '@app-template/packages/schema'

export const MessageId = SchemaId.build('MessageId')
export type MessageId = typeof MessageId.Type

/** A text Postgres can store: no NUL character. */
export const textPattern = /^[^\0]*$/u

/** The characters of a message's opening, counted in UTF-16 code units as `String.length`. */
const openingLength = 2_000

/** A message's text, its pure steps. */
export class MessageText {
  static readonly isBlank = (text: string) => pipe(text, Str.trim, Str.isEmpty)

  /**
   * The text's first 2 000 characters, what a title is proposed from: a longer prompt could reach
   * the title model's higher price past 100 000 tokens, which no price the app stores holds.
   */
  static readonly buildOpening = (text: string) => Str.takeLeft(text, openingLength)
}
