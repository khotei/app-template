import { PgClient } from '@effect/sql-pg'
import { Effect, Layer, type Types } from 'effect'

import { type DatabaseConfig, databaseConfig } from '@app-template/kernel/config'

/** How a process pools its connections: the client's options the database's settings leave open. */
export type PoolOptions = Types.Simplify<
  Omit<PgClient.PgPoolConfig, keyof DatabaseConfig | 'url' | 'ssl'>
>

/**
 * `PgClient` and `SqlClient` on the configured database, a pool of `pool`, over TLS with the
 * server's certificate verified against the CAs `NODE_EXTRA_CA_CERTS` adds. The pool connects on
 * the first statement.
 */
export const layerPgClientFromConfig = (pool: PoolOptions) =>
  databaseConfig.pipe(
    Effect.map((database) => PgClient.layer({ ...pool, ...database, ssl: true })),
    Layer.unwrap,
  )
