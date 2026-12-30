import { sql } from 'drizzle-orm'
import { check, jsonb, snakeCase, text, unique, uuid } from 'drizzle-orm/pg-core'

import { DbColumn } from '@app-template/core-packages/db'

import { users } from '#kernel/data/user/user.table'

/**
 * What a chat keeps of its context once compacted, as the column `compacted` holds it: the
 * latest summary of the messages a reply no longer sends, and the message its replies send from.
 */
export interface ChatCompacted {
  readonly headMessageId: string
  readonly text: string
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
    // The target of `messages_chat_id_user_id_fk` and `runs_chat_id_user_id_fk`, and, the user
    // first, an index for a page of their chats.
    unique('chats_user_id_id_unique').on(table.userId, table.id),
  ],
)
