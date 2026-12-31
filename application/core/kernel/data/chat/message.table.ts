import { sql } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/effect-schema'
import { check, foreignKey, pgEnum, snakeCase, text, unique, uuid } from 'drizzle-orm/pg-core'

import { chats } from '#data/chat/chat.table'
import { DbColumn } from '#db'

export const messageAuthors = ['user', 'assistant'] as const

export const messageAuthor = pgEnum('message_author', messageAuthors)

export const messages = snakeCase.table(
  'messages',
  {
    id: DbColumn.id(),
    chatId: uuid().notNull(),
    /** The owner of the message's chat, held by `messages_chat_id_user_id_fk`. */
    userId: uuid().notNull(),
    author: messageAuthor().notNull(),
    text: text().notNull(),
    createdAt: DbColumn.createdAt(),
  },
  (table) => [
    check('messages_text_check', sql`btrim(${table.text}) <> ''`),
    // One key over both columns, so `user_id` can only name the owner of `chat_id`.
    foreignKey({
      name: 'messages_chat_id_user_id_fk',
      columns: [table.chatId, table.userId],
      foreignColumns: [chats.id, chats.userId],
    }).onDelete('cascade'),
    // The target of `runs_user_message_id_chat_id_fk` and `runs_assistant_message_id_chat_id_fk`,
    // and, the chat first, an index for a read of its messages by id.
    unique('messages_chat_id_id_unique').on(table.chatId, table.id),
  ],
)

export const MessageColumns = createSelectSchema(messages)
export type MessageColumns = typeof MessageColumns.Type
