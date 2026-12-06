import type * as PgDrizzle from 'drizzle-orm/effect-postgres'
import { Context, Layer } from 'effect'

import { DbClient } from '@app-template/packages/db'

import { relations } from '#kernel/data/relations'

/**
 * Needs the `PgClient` in the context: a process provides `PgClient.layerConfig`, a Lambda Alchemy's
 * `SQL.PostgresLayer`, a pool per invocation, tests `PgClientTest`.
 */
export class Db extends Context.Service<Db, PgDrizzle.EffectPgDatabase<typeof relations>>()(
  '@app-template/kernel/data/Db',
  { make: DbClient.create(relations) },
) {
  static readonly layer = Layer.effect(this, this.make)
}
