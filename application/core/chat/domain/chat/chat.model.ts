import { Effect, Schema } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/domain'

import { ChatContext } from '#chat/domain/chat-context/chat-context.model'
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
 * A chat as `chats` holds it, read with its newest Run: an update writes its title and its
 * context both, as read, and `updatedAt`; no json variant holds `context`.
 */
export class Chat extends Model.Class<Chat>('Chat')({
  /** None until the chat's context is cut: a reply then sends every message. */
  context: Schema.OptionFromNullOr(ChatContext).pipe(Model.Sensitive),
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(ChatId),
  /**
   * The newest Run by its time, read with the chat and never written; none before its first ask. It
   * is not always the active one: a failed Run dated later hides it here, never on its message.
   */
  run: Schema.OptionFromNullOr(Run).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.FieldOnly(['select']),
  ),
  title: Schema.OptionFromNullOr(ChatTitle),
  updatedAt: Model.DateTimeUpdateFromDate,
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
}) {}
