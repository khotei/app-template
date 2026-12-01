import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import { resolvePoolConfig } from '@alchemy.run/sql/PostgresTls'
import { PgClient } from '@effect/sql-pg'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { Duration, Effect, Layer } from 'effect'

import { Database, databaseName } from '#deployment/postgres/postgres.resource'

/** The database's URL over an `RDS.Connect` binding, read where it runs, with its secret's password. */
const bindDatabaseUrl = Effect.gen(function* () {
  const { cluster, secret } = yield* Database
  const connection = yield* AWS.RDS.Connect(cluster, { secret, database: databaseName })
  return Effect.map(connection, (info) => info.url)
})

/**
 * `PgClient` and `SqlClient` over an `RDS.Connect` binding, one pool of `maxConnections` for the
 * environment's life. At runtime the binding's URL, with the password the cluster's secret
 * holds, is read once; the pool connects on the first statement, which waits up to 45 s
 * for a database that wakes. At the deploy the init only binds, and the client it gets never
 * connects.
 */
export const layerPgClientFromBindings = (maxConnections: number) =>
  Layer.unwrap(
    Effect.gen(function* () {
      const url = yield* bindDatabaseUrl

      if (!globalThis.__ALCHEMY_RUNTIME__) return SQL.PostgresLayer({ url })
      // The init runs in its environment's runtime context, which the binding's read needs.
      const runtimeUrl = yield* url.pipe(Effect.orDie, Effect.provide(RuntimeContext.phantom))
      // The binding's `sslmode`, as Alchemy's own Postgres client reads it.
      return PgClient.layer(
        resolvePoolConfig(runtimeUrl, { maxConnections, connectTimeout: Duration.seconds(45) }),
      ).pipe(Layer.orDie)
    }),
  ).pipe(Layer.provide(AWS.RDS.ConnectHttp))

/**
 * `PgClient` and `SqlClient` over an `RDS.Connect` binding, whose pool Alchemy opens on an
 * invocation's first statement and closes when the invocation settles: a frozen Lambda keeps no
 * socket, and none keeps the database awake.
 */
export const PgClientPerInvocation = bindDatabaseUrl.pipe(
  Effect.map((url) => SQL.PostgresLayer({ url })),
  Layer.unwrap,
  Layer.provide(AWS.RDS.ConnectHttp),
)
