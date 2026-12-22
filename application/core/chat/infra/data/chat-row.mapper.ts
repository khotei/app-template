import { Effect, type Option } from 'effect'

import type { Chat } from '#chat/domain/chat/chat.model'
import type { ChatEntity } from '#chat/infra/data/chat.repository'

/** A chat's row, its newest Run nested, as the model. */
export class ChatRowMapper {
  static readonly toChat = (row: Option.Option<ChatEntity>): Effect.Effect<Option.Option<Chat>> =>
    Effect.die(['todo', row])

  static readonly toChats = (rows: ReadonlyArray<ChatEntity>): Effect.Effect<ReadonlyArray<Chat>> =>
    Effect.die(['todo', rows])
}
