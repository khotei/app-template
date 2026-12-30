import { Array as Arr, Schema } from 'effect'

import { maxMessageLength, UserMessage } from '@app-template/domain/chat'

/** The text of a user's message, held to the bounds the api takes it by. */
export const MessageString = UserMessage.fields.text
  .check(Schema.isMaxCodePoints(maxMessageLength))
  .pipe(Schema.brand('MessageString'))
export type MessageString = typeof MessageString.Type

export class MessageLength {
  /** Whether a text is longer than `MessageString` takes, by the same count. */
  static readonly isOver = (text: string) => Arr.fromIterable(text).length > maxMessageLength
}
