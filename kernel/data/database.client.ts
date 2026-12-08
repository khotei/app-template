import { PgClient } from '@effect/sql-pg'
import type * as PgDrizzle from 'drizzle-orm/effect-postgres'
import { Config, Context, Layer, type Redacted } from 'effect'

import { DbClient } from '@app-template/packages/db'

import { relations } from '#kernel/data/relations'

/**
 * Needs the `PgClient` in the context: a process provides `Database.layerPgClient`, a Lambda
 * Alchemy's `SQL.PostgresLayer`, a pool per invocation, tests `PgClientTest`.
 */
export class Database extends Context.Service<
  Database,
  PgDrizzle.EffectPgDatabase<typeof relations>
>()('@app-template/kernel/data/Database', { make: DbClient.create(relations) }) {
  static readonly layer = Layer.effect(this, this.make)

  /**
   * A process's `PgClient`, one pool for its life, on the URL `url` reads as it is built.
   *
   * WORKAROUND(no issue): the database's certificate goes unchecked, as checking it takes floci's
   * CA read from a file in every process: Bun takes no `NODE_EXTRA_CA_CERTS` from an env file. It
   * goes when a process trusts floci's CA without that file.
   */
  static readonly layerPgClient = (url: Config.Config<Redacted.Redacted<string>>) =>
    PgClient.layerConfig({ url, ssl: Config.succeed({ rejectUnauthorized: false }) })
}
