import { PgClient } from '@effect/sql-pg'
import { Effect, Layer } from 'effect'

import { databaseConfig } from '@app-template/kernel/config'

/**
 * `PgClient` and `SqlClient` on the configured database, one pool for the process's life, over TLS
 * with the server's certificate verified against the CAs `NODE_EXTRA_CA_CERTS` adds. The pool
 * connects on the first statement.
 */
export const PgClientFromConfig = databaseConfig.pipe(
  Effect.map((database) => PgClient.layer({ ...database, ssl: true })),
  Layer.unwrap,
)
