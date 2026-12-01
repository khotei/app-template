import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import { resolvePoolConfig } from '@alchemy.run/sql/PostgresTls'
import { PgClient } from '@effect/sql-pg'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { Config, Duration, Effect, Layer, Option, Redacted } from 'effect'

import { Database, databaseName } from '#deployment/postgres/postgres.resource'

/**
 * The CAs a Lambda that connects trusts: the Lambda Node runtime's own bundle, which holds RDS's,
 * as Node 20 and later load none of it by default.
 */
export const databaseCaEnv = { NODE_EXTRA_CA_CERTS: '/var/runtime/ca-cert.pem' } as const

/**
 * The database's URL over an `RDS.Connect` binding, read where it runs, with its secret's
 * password. On AWS it asks for the certificate verified: `RDS.Connect` asks for `no-verify`, which
 * floci, setting `FLOCI_ENDPOINT` inside its Lambdas, keeps, as its Postgres certificate chains to
 * its own CA.
 */
const bindDatabaseUrl = Effect.gen(function* () {
  const { cluster, secret } = yield* Database
  const connection = yield* AWS.RDS.Connect(cluster, { secret, database: databaseName })
  return connection.pipe(
    Effect.map((info) => info.url),
    Effect.flatMap(
      Effect.fn('requireVerifiedCertificateOnAws')(function* (url: Redacted.Redacted<string>) {
        const floci = yield* Config.option(Config.String('FLOCI_ENDPOINT')).pipe(Effect.orDie)
        if (Option.isSome(floci)) return url

        const verified = new URL(Redacted.value(url))
        verified.searchParams.set('sslmode', 'verify-full')
        return Redacted.make(verified.href)
      }),
    ),
  )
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
