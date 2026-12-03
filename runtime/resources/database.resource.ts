import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import { resolvePoolConfig } from '@alchemy.run/sql/PostgresTls'
import { PgClient } from '@effect/sql-pg'
import { defaultProviderMode, type ProviderMode } from 'alchemy/ProviderMode'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { Duration, Effect, Layer, Redacted, Schema } from 'effect'

import { migrationsFolder } from '@app-template/kernel/data/migrations'

/** The one database of the cluster, which the app's tables live in. */
export const databaseName = 'app_template'

/**
 * The cluster's capacity in ACUs by the mode its stage runs in: awake on floci (`alchemy dev`
 * and the tests), paused after five idle minutes on AWS.
 */
const capacityByMode = {
  local: { MinCapacity: 0.5, MaxCapacity: 4 },
  live: { MinCapacity: 0, MaxCapacity: 4, SecondsUntilAutoPause: 300 },
} as const satisfies Record<
  ProviderMode,
  AWS.RDS.DBClusterProps['serverlessV2ScalingConfiguration']
>

/**
 * The Aurora Serverless v2 cluster every stage runs: its engine, database, network and capacity.
 * Postgres 18 needs its parameter group's family named, or floci starts its default 16.
 */
export const databaseProps = Effect.gen(function* () {
  // Public subnets behind an internet gateway, no NAT, and the Postgres port open to any
  // address, as the Lambdas that connect run outside any VPC.
  const network = yield* AWS.EC2.Network('network', { cidrBlock: '10.0.0.0/16' })
  const access = yield* AWS.EC2.SecurityGroup('database-access', {
    vpcId: network.vpcId,
    ingress: [{ ipProtocol: 'tcp', fromPort: 5432, toPort: 5432, cidrIpv4: '0.0.0.0/0' }],
  })

  const mode = yield* defaultProviderMode

  return {
    subnetIds: network.publicSubnetIds,
    securityGroupIds: [access.groupId],
    databaseName,
    engineVersion: '18',
    parameterGroup: { family: 'aurora-postgresql18' },
    // A reply's transaction lives minutes, past what the Data API holds open.
    dataApi: false,
    instance: { dbInstanceClass: 'db.serverless', publiclyAccessible: true },
    cluster: { serverlessV2ScalingConfiguration: capacityByMode[mode] },
  } satisfies AWS.RDS.AuroraProps
})

/** The cluster's master user, as the JSON of its secret holds it. */
const MasterUser = Schema.fromJsonString(
  Schema.Struct({ username: Schema.String, password: Schema.String }),
)

/** The master user a secret's value holds, which a read may hand back `Redacted`. */
export const decodeMasterUser = (secretString: string | Redacted.Redacted<string> | undefined) =>
  Schema.decodeUnknownEffect(MasterUser)(
    Redacted.isRedacted(secretString) ? Redacted.value(secretString) : secretString,
  )

/** The app's Postgres, its master password in a secret the cluster's helper generates. */
export const Database = Effect.gen(function* () {
  const props = yield* databaseProps

  return yield* AWS.RDS.Aurora('database', {
    ...props,
    // Applied from this machine at each deploy; drizzle-kit's own history is converted once.
    migrations: migrationsFolder,
    migrationsTransport: 'direct',
  })
})

/**
 * The CAs a Lambda that connects trusts: the Lambda Node runtime's own bundle, which holds RDS's,
 * as Node 20 and later load none of it by default.
 */
export const databaseCaEnv = { NODE_EXTRA_CA_CERTS: '/var/runtime/ca-cert.pem' } as const

/** `url` asking for the certificate verified, where `RDS.Connect` asks for `no-verify`. */
const requireVerifiedCertificate = (url: Redacted.Redacted<string>) => {
  const verified = new URL(Redacted.value(url))
  verified.searchParams.set('sslmode', 'verify-full')
  return Redacted.make(verified.href)
}

/** The database's URL over an `RDS.Connect` binding, read where it runs, with its secret's password. */
const bindDatabaseUrl = Effect.gen(function* () {
  const { cluster, secret } = yield* Database
  const connection = yield* AWS.RDS.Connect(cluster, { secret, database: databaseName })
  return connection.pipe(Effect.map((info) => requireVerifiedCertificate(info.url)))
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
