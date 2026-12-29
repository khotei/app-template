import { Schema, type Types } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/domain'
import { SchemaField, SchemaUnion } from '@app-template/packages/schema'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageId, MessageString, textPattern } from '#chat/domain/message/message.util'
import { CompletedRun, Run } from '#chat/domain/run/run.model'

export class MessageNotFoundError extends Schema.TaggedError<MessageNotFoundError>()(
  'MessageNotFoundError',
  { id: MessageId },
  { httpApiStatus: 404 },
) {
  override get message() {
    return `no message ${this.id} in the chat`
  }
}

const messageFields = {
  chatId: ChatId.pipe(SchemaField.InsertOnly),
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(MessageId),
  /** Finished text: a user's as asked, an assistant's as the Run that wrote it ended with. */
  text: Schema.String.check(
    Schema.isPattern(textPattern),
    Schema.makeFilter((text) => !MessageString.isBlank(text), {
      expected: 'a string with a non-whitespace character',
    }),
  ),
  /** The owner of the message's chat. */
  userId: UserId.pipe(SchemaField.InsertOnly),
}

/**
 * A message as `messages` holds it, read with its Run; a message is never changed. `R` is the
 * variant of the Run it was made with: one an ask makes is a `UserMessage<QueuedRun>`, one read a
 * `UserMessage`, its Run of any status.
 */
export class UserMessage<R extends Run = Run> extends Model.Class<UserMessage>('UserMessage')({
  ...messageFields,
  author: Schema.tag('user'),
  /** Its newest Run, read with it and never written. */
  run: Run.pipe(Model.FieldOnly(['select'])),
}) {
  declare readonly run: R

  /** Takes the class's own fields, so `R` is always the Run handed; a decode passes `options`. */
  constructor(fields: UserMessage<R>, options?: Schema.MakeOptions) {
    super(fields, options)
  }
}
export class AssistantMessage extends Model.Class<AssistantMessage>('AssistantMessage')({
  ...messageFields,
  author: Schema.tag('assistant'),
  /** The Run that wrote it, read with it and never written. */
  run: CompletedRun.pipe(Model.FieldOnly(['select'])),
}) {}

export const Message = Model.Union([UserMessage, AssistantMessage]).pipe(
  SchemaUnion.toTagged('author'),
)
export type Message = typeof Message.Type

/** A message as a language model is sent it: who wrote it and its text. */
export type ContextMessage = Types.Simplify<Pick<Message, 'author' | 'text'>>
