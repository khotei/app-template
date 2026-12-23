import { Schema, Struct, type Types } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/domain'

import { ChatId } from '#chat/domain/chat/chat.util'
import { MessageId, MessageText, textPattern } from '#chat/domain/message/message.util'
import { CompletedRun, QueuedRun, Run } from '#chat/domain/run/run.model'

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
  chatId: ChatId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(MessageId),
  /** Finished text: a user's as asked, an assistant's as the Run that wrote it settled it. */
  text: Schema.String.check(
    Schema.isPattern(textPattern),
    Schema.makeFilter((text) => !MessageText.isBlank(text), {
      expected: 'a string with a non-whitespace character',
    }),
  ),
  /** The owner of the message's chat. */
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
}

/** A message as `messages` holds it, read with its Run; a message is never changed. */
export class UserMessage extends Model.Class<UserMessage>('UserMessage')({
  ...messageFields,
  author: Schema.tag('user'),
  /** Its newest Run, read with it and never written. */
  run: Run.pipe(Model.FieldOnly(['select'])),
}) {}
export class AssistantMessage extends Model.Class<AssistantMessage>('AssistantMessage')({
  ...messageFields,
  author: Schema.tag('assistant'),
  /** The Run that wrote it, read with it and never written. */
  run: CompletedRun.pipe(Model.FieldOnly(['select'])),
}) {}

const messageVariants = Model.Union([UserMessage, AssistantMessage])
export const Message = Object.assign(
  messageVariants,
  Schema.toTaggedUnion('author')(messageVariants),
)
export type Message = typeof Message.Type

/**
 * A user's message as an ask stores it: always with its queued Run. Its fields are
 * `UserMessage`'s variant fields (`Model.fields`), so each variant but the Run's stays its own.
 */
export class AskedMessage extends Model.Class<AskedMessage>('AskedMessage')({
  ...Struct.omit(Model.fields(UserMessage), ['run']),
  run: QueuedRun.pipe(Model.FieldOnly(['select'])),
}) {}

/**
 * What a new message of the author `A` is made of: its variant's insert fields but those minted
 * there, its author a literal, so the insert answers that author's fields.
 */
export type MessageFields<A extends Message['author'] = Message['author']> = {
  readonly [K in A]: Types.Simplify<
    Omit<(typeof Message.cases)[K]['insert']['~type.make.in'], 'author' | 'createdAt' | 'id'> &
      Pick<(typeof Message.cases)[K]['Type'], 'author'>
  >
}[A]

/** A message as a language model is sent it: who wrote it and its text. */
export type ContextMessage = Types.Simplify<Pick<Message, 'author' | 'text'>>
