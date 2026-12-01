import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import { resolveConnectionOptions } from '@alchemy.run/sql/PostgresTls'
import { PgClient } from '@effect/sql-pg'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { Context, Effect, Layer } from 'effect'
import { SqlClient } from 'effect/sql'

import { Database, databaseName } from '#deployment/postgres/postgres.resource'

/** The database's URL over an `RDS.Connect` binding, read where it runs, with its managed password. */
const bindDatabaseUrl = Effect.gen(function* () {
  const database = yield* Database
  const connection = yield* AWS.RDS.Connect(database, { database: databaseName })
  return Effect.map(connection, (info) => info.url)
})

/**
 * `PgClient` and `SqlClient` over an `RDS.Connect` binding. At runtime the binding's URL, with
 * the password the instance's managed secret holds, is read once and opens one pool for the
 * process's life, so a database the process cannot reach fails its start; at the deploy the init
 * only binds, and the client it gets never connects.
 */
export const PgClientFromBindings = Layer.unwrap(
  Effect.gen(function* () {
    const url = yield* bindDatabaseUrl

    if (!globalThis.__ALCHEMY_RUNTIME__) return SQL.PostgresLayer({ url })
    // The init runs in its process's runtime context, which the binding's read needs.
    const runtimeUrl = yield* url.pipe(Effect.orDie, Effect.provide(RuntimeContext.phantom))
    // The binding's `sslmode`, as Alchemy's own Postgres client reads it.
    return PgClient.layer(resolveConnectionOptions(runtimeUrl)).pipe(
      // The pool connects lazily; one statement now fails the start, not the first job.
      Layer.tap((context) => Context.get(context, SqlClient.SqlClient)`select 1`),
      Layer.orDie,
    )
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
