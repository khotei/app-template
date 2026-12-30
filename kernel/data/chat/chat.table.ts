import { sql } from 'drizzle-orm'
import { check, index, jsonb, snakeCase, text, unique, uuid } from 'drizzle-orm/pg-core'

import { DbColumn } from '@app-template/packages/db'

import { users } from '#kernel/data/user/user.table'

/**
 * What a chat keeps of its context once compacted, as the column `compacted` holds it: the
 * latest summary of the messages a reply no longer sends, and the message its replies send from.
 */
export interface ChatCompacted {
  readonly headMessageId: string
  readonly summary: string
}

export const chats = snakeCase.table(
  'chats',
  {
    id: DbColumn.id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text(),
    /** Null until the chat's context is compacted. */
    compacted: jsonb().$type<ChatCompacted>(),
    createdAt: DbColumn.createdAt(),
    updatedAt: DbColumn.updatedAt(),
  },
  (table) => [
    check(
      'chats_title_check',
      sql`${table.title} = btrim(${table.title}) and ${table.title} <> ''`,
    ),
    index('chats_user_id_created_at_index').on(table.userId, table.createdAt.desc().nullsFirst()),
    // The target of `messages_chat_id_user_id_fk` and `runs_chat_id_user_id_fk`.
    unique('chats_id_user_id_unique').on(table.id, table.userId),
  ],
)
