import { Schema } from 'effect'

import type { FilterOf } from '@app-template/kernel/data'
import { MessageColumns, RunColumns } from '@app-template/kernel/data'
import type { Keyed } from '@app-template/packages/db'

/**
 * A message with its Run, flat: a user's the newest that answers it, an assistant's the one that
 * wrote it. Every read nests both and picks the Run with `MessageStatement.buildEntity`.
 */
export const MessageEntity = Schema.Struct({
  ...MessageColumns.fields,
  run: Schema.NullOr(RunColumns),
})
export type MessageEntity = typeof MessageEntity.Type

/** A read finds a message by the key or a chat's by `chatId`, narrowed by the rest. */
export type MessageEntityWhere = Keyed<FilterOf<'messages'>, MessageColumns, 'chatId' | 'id'>

interface MessageRead extends Omit<MessageEntity, 'run'> {
  readonly newestRun: RunColumns | null
  readonly replyOf: RunColumns | null
}

/** What `MessageRepository` builds its statements from. */
export class MessageStatement {
  static readonly buildEntity = ({
    newestRun,
    replyOf,
    ...message
  }: MessageRead): MessageEntity => ({
    ...message,
    run: { assistant: replyOf, user: newestRun }[message.author],
  })
}
