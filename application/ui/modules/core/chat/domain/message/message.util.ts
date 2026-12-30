import { Array as Arr, Schema } from 'effect'

import { maxMessageLength, UserMessage } from '@app-template/domain/chat'

/** The text of a user's message, held to the bounds the api takes it by. */
export const MessageString = UserMessage.fields.text
  .check(Schema.isMaxCodePoints(maxMessageLength))
  .pipe(Schema.brand('MessageString'))
export type MessageString = typeof MessageString.Type

export class MessageLength {
  /** The length of a text by the count `MessageString` is held to. */
  static readonly build = (text: string): number => Arr.fromIterable(text).length

  /** Whether a text is longer than `MessageString` takes. */
  static readonly isOver = (text: string): boolean => MessageLength.build(text) > maxMessageLength
}
