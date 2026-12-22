import type { Effect, Option } from 'effect'

import { SchemaRowCodec } from '@app-template/packages/schema'

import { Chat } from '#chat/domain/chat/chat.model'
import type { ChatEntity } from '#chat/infra/data/chat.repository'

/** A chat's row, its newest Run nested, as the model. */
export class ChatRowMapper {
  static readonly toChat = (row: Option.Option<ChatEntity>): Effect.Effect<Option.Option<Chat>> =>
    SchemaRowCodec.decodeUnknownOne(Chat)(row)

  static readonly toChats = (rows: ReadonlyArray<ChatEntity>): Effect.Effect<ReadonlyArray<Chat>> =>
    SchemaRowCodec.decodeUnknownMany(Chat)(rows)
}
