import { Effect, Schema, Struct, type Types } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/domain'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageId, MessageText, textPattern } from '#chat/domain/message/message.util'
import { Run } from '#chat/domain/run/run.model'

export const MessageAuthor = Schema.Literals(['user', 'assistant'])
export type MessageAuthor = typeof MessageAuthor.Type

export class MessageNotFoundError extends Schema.TaggedError<MessageNotFoundError>()(
  'MessageNotFoundError',
  { id: MessageId },
  { httpApiStatus: 404 },
) {
  override get message() {
    return `no message ${this.id} in the chat`
  }
}

/** A message as `messages` holds it, read with its Run; a message is never changed. */
export class Message extends Model.Class<Message>('Message')({
  id: Model.UuidV7Insert(MessageId),
  chatId: ChatId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  /** The owner of the message's chat. */
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  author: MessageAuthor.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  /** Finished text: a user's as asked, an assistant's as the Run that wrote it settled it. */
  text: Schema.String.check(
    Schema.isPattern(textPattern),
    Schema.makeFilter((text) => !MessageText.isBlank(text), {
      expected: 'a string with a non-whitespace character',
    }),
  ),
  createdAt: Model.DateTimeInsertFromDate,
  /** A user's newest Run, an assistant's own; read with the message, never written. */
  run: Schema.OptionFromNullOr(Run).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.FieldOnly(['select']),
  ),
}) {}

/**
 * A user's message as an ask stores it: always with its queued Run. Its fields are `Message`'s
 * variant fields (`Model.fields`), so each variant but the Run's stays `Message`'s.
 */
export class AskedMessage extends Model.Class<AskedMessage>('AskedMessage')({
  ...Struct.omit(Model.fields(Message), ['run']),
  run: Run.pipe(Model.FieldOnly(['select'])),
}) {}

/** A message as a language model is sent it: who wrote it and its text. */
export type ContextMessage = Types.Simplify<Pick<Message, 'author' | 'text'>>
