import type * as PgDrizzle from 'drizzle-orm/effect-postgres'

import { PgClient } from '@effect/sql-pg'
import { Config, Context, Duration, Effect, Layer, type Redacted } from 'effect'
import type { SqlClient, SqlError } from 'effect/sql'

import { Connect, type ConnectResource } from '@alchemy.run/aws/RDS/Connect'
import { ConnectHttp } from '@alchemy.run/aws/RDS/ConnectHttp'
import type { Secret } from '@alchemy.run/aws/SecretsManager/Secret'
import { PostgresLayer } from '@alchemy.run/sql/Postgres'

import { DbClient } from '@app-template/core-packages/db'

import { relations } from '#kernel/data/relations'

/** What a Lambda's pool connects through: the Aurora cluster and the secret of its master user. */
export interface AuroraDatabaseAccess {
  readonly cluster: ConnectResource
  readonly secret: Secret
}

/**
 * An Aurora database as a Lambda's client takes it: the effect that declares it, returning what
 * its pool connects through, with what the client reads beside it, the database's name and `ssl`,
 * its certificate check (a `runtime/` template's instance and its statics).
 */
export type AuroraDatabaseResource<R, RSsl> = Effect.Effect<AuroraDatabaseAccess, never, R> & {
  readonly databaseName: string
  readonly ssl: Effect.Effect<PgClient.PgPoolConfig['ssl'], never, RSsl>
}

/**
 * Needs the `PgClient` in the context: a process provides `DatabaseClient.layerClientFromUrl`, a
 * Lambda `DatabaseClient.layerClientFromAurora`, a pool per invocation, tests `PgClientTest`.
 */
export class DatabaseClient extends Context.Service<
  DatabaseClient,
  PgDrizzle.EffectPgDatabase<typeof relations>
>()('@app-template/application/core/kernel/data/DatabaseClient', {
  make: DbClient.make(relations),
}) {
  static readonly layer = Layer.effect(this, this.make)

  /**
   * A process's `PgClient`, one pool for its life, on the URL `url` reads as it is built.
   *
   * WORKAROUND(no issue): the database's certificate goes unchecked, as checking it takes floci's
   * CA read from a file in every process: Bun takes no `NODE_EXTRA_CA_CERTS` from an env file. It
   * goes when a process trusts floci's CA without that file.
   */
  static readonly layerClientFromUrl = (
    url: Config.Config<Redacted.Redacted<string>>,
  ): Layer.Layer<PgClient.PgClient | SqlClient.SqlClient, Config.ConfigError | SqlError.SqlError> =>
    PgClient.layerConfig({ ssl: Config.succeed({ rejectUnauthorized: false }), url })

  /**
   * A Lambda's `PgClient` and `SqlClient` over Alchemy's `RDS.Connect` binding to the cluster
   * `aurora` declares: the binding grants the host the read of the master user's secret, and
   * resolves the address and the user on an invocation's first statement, when the pool opens on
   * `aurora.databaseName`, checking the certificate as `aurora.ssl` decides; the pool closes as the
   * invocation settles, so a frozen Lambda holds no socket. A connection waits up to 45 s for a
   * database that wakes.
   */
  static readonly layerClientFromAurora = <R, RSsl>(aurora: AuroraDatabaseResource<R, RSsl>) =>
    Layer.unwrap(
      Effect.gen(function* () {
        const { cluster, secret } = yield* aurora
        const ssl = yield* aurora.ssl
        const connect = yield* Connect(cluster, { database: aurora.databaseName, secret })

        return PostgresLayer({
          connectTimeout: Duration.seconds(45),
          ssl,
          url: Effect.map(connect, (connection) => connection.url),
        })
      }),
    ).pipe(Layer.provide(ConnectHttp))
}
