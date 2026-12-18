import { sql } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/effect-schema'
import { check, index, jsonb, snakeCase, text, unique, uuid } from 'drizzle-orm/pg-core'
import { Schema } from 'effect'

import { DbColumn } from '@app-template/packages/db'

import { users } from '#kernel/data/user/user.table'

/**
 * What a chat keeps of its context once compacted, as the column `context` holds it: the
 * latest summary of the messages a reply no longer sends, and the message its replies send from.
 */
export const ChatContext = Schema.Struct({
  compacted: Schema.String,
  headMessageId: Schema.String,
})
export type ChatContext = typeof ChatContext.Type

/**
 * The characters JavaScript's `trim` removes, its WhiteSpace and LineTerminator, as the body of a
 * bracket expression in escapes JavaScript and Postgres regular expressions read alike.
 */
export const whitespaceClass = String.raw`\t\n\v\f\r \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff`

/**
 * Every character up to U+FFFF. Removing them leaves those past it, which UTF-16 stores in two
 * units, so adding their count to `char_length` counts a title as `ChatTitle` does.
 */
const basicPlaneCharacterPattern = String.raw`[^\U00010000-\U0010FFFF]`

/**
 * `@?` over one strict path refuses a missing key, a JSON `null` and an array; `jsonb_typeof` lets
 * all three through, and a lax path the array, which it unwraps.
 */
const chatContextJsonPath =
  'strict $ ? (@.type() == "object" && @.compacted.type() == "string" && @.headMessageId like_regex "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$")'

export const chats = snakeCase.table(
  'chats',
  {
    id: DbColumn.id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text(),
    /** Null until the chat's context is cut. */
    context: jsonb().$type<ChatContext>(),
    createdAt: DbColumn.createdAt(),
    updatedAt: DbColumn.updatedAt(),
  },
  (table) => [
    check(
      'chats_title_check',
      sql`${table.title} !~ ${`^[${whitespaceClass}]|[${whitespaceClass}]$`} and ${table.title} <> '' and char_length(${table.title}) + char_length(regexp_replace(${table.title}, ${basicPlaneCharacterPattern}, '', 'g')) <= 120`,
    ),
    check(
      'chats_context_check',
      sql`${table.context} is null or ${table.context} @? ${chatContextJsonPath}`,
    ),
    index('chats_user_id_created_at_index').on(table.userId, table.createdAt.desc().nullsFirst()),
    // The target of `messages_chat_id_user_id_fk` and `runs_chat_id_user_id_fk`.
    unique('chats_id_user_id_unique').on(table.id, table.userId),
  ],
)

/** The columns of a chat, which its entity extends. */
export const ChatColumns = createSelectSchema(chats, { context: () => ChatContext })
export type ChatColumns = typeof ChatColumns.Type
