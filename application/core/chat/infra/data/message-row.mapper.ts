import { Effect, type Option } from 'effect'

import type { Message } from '#chat/domain/message/message.model'
import type { MessageEntity } from '#chat/infra/data/message.repository'

/** A message's row, its Run nested, as the variant its author makes it. */
export class MessageRowMapper {
  static readonly toMessage = (
    row: Option.Option<MessageEntity>,
  ): Effect.Effect<Option.Option<Message>> => Effect.die(['todo', row])

  static readonly toMessages = (
    rows: ReadonlyArray<MessageEntity>,
  ): Effect.Effect<ReadonlyArray<Message>> => Effect.die(['todo', rows])
}
