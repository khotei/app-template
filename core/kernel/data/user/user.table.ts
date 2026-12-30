import { sql } from 'drizzle-orm'
import { check, pgEnum, snakeCase, text, uuid } from 'drizzle-orm/pg-core'

import { DbColumn } from '@app-template/core-packages/db'

/**
 * A check reads its source as SQL, so it uses only syntax that JavaScript and Postgres regular
 * expressions read alike.
 */
const secretHashPattern = /^[0-9a-f]{64}$/

export const users = snakeCase.table('users', {
  id: DbColumn.id(),
  createdAt: DbColumn.createdAt(),
})

export const credentialKinds = ['secret'] as const

export const credentialKind = pgEnum('credential_kind', credentialKinds)

export const credentials = snakeCase.table(
  'credentials',
  {
    hash: text().primaryKey(),
    kind: credentialKind().notNull(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
  },
  (table) => [check('credentials_hash_check', sql`${table.hash} ~ ${secretHashPattern.source}`)],
)
