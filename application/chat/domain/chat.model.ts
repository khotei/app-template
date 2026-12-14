import { Effect, Schema, type Types } from 'effect'
import { Model } from 'effect/schema'
import type { SetOptional, SetRequired } from 'type-fest'

import { UserId } from '@app-template/application/user/model'

import { ChatId } from '#chat/domain/chat.util'
import { MessageId, textPattern } from '#chat/domain/message.util'
import { Run } from '#chat/domain/run.model'

export const maxTitleLength = 120

/** Its length is counted in UTF-16 code units, as `Schema.isMaxLength` counts them. */
export const ChatTitle = Schema.String.check(
  Schema.isTrimmed(),
  Schema.isNonEmpty(),
  Schema.isMaxLength(maxTitleLength),
  Schema.isPattern(textPattern),
).pipe(Schema.brand('ChatTitle'))
export type ChatTitle = typeof ChatTitle.Type

/**
 * What a chat keeps of its context once compacted: `compacted`, the latest summary of the
 * messages a reply no longer sends, and its head, the message its replies send from.
 */
export const ChatContext = Schema.Struct({
  compacted: Schema.String,
  headMessageId: MessageId,
})
export type ChatContext = typeof ChatContext.Type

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
 * A chat as `chats` holds it, read with its newest Run: an update writes its title or context,
 * and `updatedAt`; no json variant holds `context`.
 */
export class Chat extends Model.Class<Chat>('Chat')({
  id: Model.UuidV7Insert(ChatId),
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  title: Schema.OptionFromNullOr(ChatTitle).pipe(Schema.withConstructorDefault(Effect.succeedNone)),
  /** None until the chat's context is cut: a reply then sends every message. */
  context: Schema.OptionFromNullOr(ChatContext).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.Sensitive,
  ),
  createdAt: Model.DateTimeInsertFromDate,
  updatedAt: Model.DateTimeUpdateFromDate,
  /** The newest Run, read with the chat and never written; none before its first ask. */
  run: Schema.OptionFromNullOr(Run).pipe(
    Schema.withConstructorDefault(Effect.succeedNone),
    Model.FieldOnly(['select']),
  ),
}) {}

/**
 * A chat by id, narrowed by its owner or by the title it must still hold, none for untitled. A
 * call on a user's behalf requires the owner, so none reaches another's.
 */
export type ChatWhere = Types.Simplify<
  SetOptional<Pick<Chat, 'id' | 'userId' | 'title'>, 'userId' | 'title'>
>

/** The chat an ask or a retry acts in, by its id, of the user `userId` names. */
export type AskChatWhere = Types.Simplify<SetRequired<Pick<ChatWhere, 'id' | 'userId'>, 'userId'>>
