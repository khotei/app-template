import type { Effect, Option } from 'effect'

import { SchemaRowCodec } from '@app-template/packages/schema'

import { Message } from '#chat/domain/message/message.model'
import type { MessageEntity } from '#chat/infra/data/message.repository'

/** A message's row, its Run nested, as the variant its author makes it. */
export class MessageRowMapper {
  static readonly toMessage = (
    row: Option.Option<MessageEntity>,
  ): Effect.Effect<Option.Option<Message>> => SchemaRowCodec.decodeUnknownOne(Message)(row)

  static readonly toMessages = (
    rows: ReadonlyArray<MessageEntity>,
  ): Effect.Effect<ReadonlyArray<Message>> => SchemaRowCodec.decodeUnknownMany(Message)(rows)
}
