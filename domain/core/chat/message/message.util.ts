import { Array as Arr, pipe, String as Str } from 'effect'

import { SchemaId } from '@app-template/packages/schema'

export const MessageId = SchemaId.build('MessageId')
export type MessageId = typeof MessageId.Type

/** A text Postgres can store: no NUL character. */
export const textPattern = /^[^\0]*$/u

/** The most characters a user asks with, counted in code points, so an emoji counts once. */
export const maxMessageLength = 20_000

/** A message's text, its pure steps. */
export class MessageString {
  /** The characters of a message's opening, counted in code points, so an emoji counts once. */
  static readonly openingLength = 2_000

  static readonly isBlank = (text: string) => pipe(text, Str.trim, Str.isEmpty)

  /**
   * The text's first 2 000 characters past its leading whitespace, what a title is proposed from: a
   * longer prompt could reach the title model's higher price past 100 000 tokens, which no price
   * the app stores holds. Cut by code points, so no emoji is split into half a pair.
   */
  static readonly buildOpening = (text: string) =>
    pipe(
      text,
      Str.trimStart,
      (trimmed) => Arr.fromIterable(trimmed),
      Arr.take(MessageString.openingLength),
      Arr.join(''),
    )
}
