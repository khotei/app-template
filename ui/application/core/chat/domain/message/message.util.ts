import { Array as Arr, Schema } from 'effect'

import {
  MessageString as DomainMessageString,
  UserMessage as DomainUserMessage,
} from '@app-template/domain/chat'

/** The text of a user's message, held to the bounds the api takes it by. */
export const MessageString = DomainUserMessage.fields.text
  .check(Schema.isMaxCodePoints(DomainMessageString.maxLength))
  .pipe(Schema.brand('MessageString'))
export type MessageString = typeof MessageString.Type

export class MessageLength {
  /** Whether a text is longer than `MessageString` takes, by the same count. */
  static readonly isOver = (text: string) =>
    Arr.fromIterable(text).length > DomainMessageString.maxLength
}
