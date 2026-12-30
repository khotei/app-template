import { Effect, Schema } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/domain'
import { SchemaField } from '@app-template/packages/schema'

import { ChatCompacted } from '#chat/domain/chat-compacted/chat-compacted.model'
import { ChatId } from '#chat/domain/chat/chat.util'
import { textPattern } from '#chat/domain/message/message.util'
import { Run } from '#chat/domain/run/run.model'

export const maxTitleLength = 120

/** Its length is counted in UTF-16 code units, as `Schema.isMaxLength` counts them. */
export const ChatTitle = Schema.String.check(
  Schema.isTrimmed(),
  Schema.isNonEmpty(),
  Schema.isMaxLength(maxTitleLength),
  Schema.isPattern(textPattern),
).pipe(Schema.brand('ChatTitle'))
export type ChatTitle = typeof ChatTitle.Type

export class ChatNotFoundError extends Schema.TaggedError<ChatNotFoundError>()(
  'ChatNotFoundError',
  { id: ChatId },
  { httpApiStatus: 404 },
) {
  override get message() {
    return `no chat ${this.id} of the user`
  }
}

/**
 * A chat as `chats` holds it, read with its newest Run: an update writes its title and what
 * is compacted both, as read, and `updatedAt`; no json variant holds `compacted`.
 */
export class Chat extends Model.Class<Chat>('Chat')({
  /** None until the chat's context is compacted: a reply then sends every message. */
  compacted: Schema.OptionFromNullOr(ChatCompacted).pipe(Model.Sensitive),
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(ChatId),
  /** The newest Run, read with the chat and never written; none only in a chat stored empty. */
  run: Schema.OptionFromNullOr(Run).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.FieldOnly(['select']),
  ),
  title: Schema.OptionFromNullOr(ChatTitle),
  updatedAt: Model.DateTimeUpdateFromDate,
  userId: UserId.pipe(SchemaField.InsertOnly),
}) {}
