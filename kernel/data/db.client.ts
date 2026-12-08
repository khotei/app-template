import { PgClient } from '@effect/sql-pg'
import type * as PgDrizzle from 'drizzle-orm/effect-postgres'
import { Config, Context, Layer, type Redacted } from 'effect'

import { DbClient } from '@app-template/packages/db'

import { relations } from '#kernel/data/relations'

/**
 * Needs the `PgClient` in the context: a process provides `Db.layerPgClient`, a Lambda Alchemy's
 * `SQL.PostgresLayer`, a pool per invocation, tests `PgClientTest`.
 */
export class Db extends Context.Service<Db, PgDrizzle.EffectPgDatabase<typeof relations>>()(
  '@app-template/kernel/data/Db',
  { make: DbClient.create(relations) },
) {
  static readonly layer = Layer.effect(this, this.make)

  /**
   * A process's `PgClient`, one pool for its life, on the URL `url` reads as it is built.
   *
   * WORKAROUND(no issue): the database's certificate goes unchecked, as a process cannot check
   * floci's: Bun takes no `NODE_EXTRA_CA_CERTS` from an env file, and `@effect/sql-pg` refuses a
   * URL's `sslmode=no-verify`. It goes when a process trusts floci's CA without a file to read.
   */
  static readonly layerPgClient = (url: Config.Config<Redacted.Redacted<string>>) =>
    PgClient.layerConfig({ url, ssl: Config.succeed({ rejectUnauthorized: false }) })
}
