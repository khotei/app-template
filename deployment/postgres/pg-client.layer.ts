import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import { Effect, Layer } from 'effect'

import { Database, databaseName } from '#deployment/postgres/postgres.resource'

/**
 * `PgClient` and `SqlClient` over an `RDS.Connect` binding, which reads the instance's managed
 * secret when a connection opens.
 */
export const PgClientFromBindings = Layer.unwrap(
  Effect.gen(function* () {
    const database = yield* Database
    const connection = yield* AWS.RDS.Connect(database, { database: databaseName })

    return SQL.PostgresLayer({ url: Effect.map(connection, ({ url }) => url) })
  }),
).pipe(Layer.provide(AWS.RDS.ConnectHttp))
