import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import { PgClient } from '@effect/sql-pg'
import * as Output from 'alchemy/Output'
import { defaultProviderMode, type ProviderMode } from 'alchemy/ProviderMode'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { ConfigProvider, Effect, Layer, Redacted, Schema } from 'effect'

import { databaseConfig } from '@app-template/kernel/config'
import { migrationsFolder } from '@app-template/kernel/data/migrations'

import {
  buildDatabaseUrl,
  layerPgClientFromConfig,
  type PoolOptions,
} from '#runtime/clients/database.client'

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
    // The app connects over Postgres's protocol through its pool, never the Data API.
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

/**
 * The secret of a fixed master user, as `AWS.RDS.Aurora` takes it, its value the JSON
 * `decodeMasterUser` reads.
 */
export const buildMasterUserSecret = (user: {
  readonly username: string
  readonly password: Redacted.Redacted<string>
}) =>
  ({
    secret: {
      secretString: Redacted.make(
        Schema.encodeSync(MasterUser)({
          username: user.username,
          password: Redacted.value(user.password),
        }),
      ),
    },
  }) satisfies Pick<AWS.RDS.AuroraProps, 'secret'>

/**
 * The cluster's master user on floci, fixed, so a process under `make dev` takes it as plain
 * settings (`HostApps`); AWS never gets it.
 */
export const localMasterUser = { username: 'app', password: Redacted.make('dev-floci-only') }

/** The master user's secret by the mode: the fixed user's on floci, none on AWS. */
const secretByMode = {
  local: buildMasterUserSecret(localMasterUser),
  live: {},
} as const satisfies Record<ProviderMode, Pick<AWS.RDS.AuroraProps, 'secret'>>

/**
 * What the cluster's secret is made from, by the mode its stage runs in: left out on AWS, the
 * cluster's helper generates the password.
 */
export const masterUserSecret: Effect.Effect<Pick<AWS.RDS.AuroraProps, 'secret'>> = Effect.map(
  defaultProviderMode,
  (mode) => secretByMode[mode],
)

/** The app's Postgres, its master user in a secret: fixed on floci, generated on AWS. */
export const Database = Effect.gen(function* () {
  const props = yield* databaseProps
  const secret = yield* masterUserSecret

  return yield* AWS.RDS.Aurora('database', {
    ...props,
    ...secret,
    // Applied from this machine at each deploy; drizzle-kit's own history is converted once.
    migrations: migrationsFolder,
    migrationsTransport: 'direct',
  })
})

/**
 * The CAs a Lambda that connects trusts: the Lambda Node runtime's own bundle, which holds RDS's,
 * as Node 20 and later load none of it by default.
 */
const databaseCaEnv = { NODE_EXTRA_CA_CERTS: '/var/runtime/ca-cert.pem' } as const

/**
 * Binds into `lambda`'s environment the database's address and name, as the settings name them,
 * and the CAs its certificate chains to; the master user is its secret's, which the Lambda reads
 * at start (`DatabaseUserFromSecret`).
 */
export const bindDatabase = Effect.fnUntraced(function* (lambda: AWS.Lambda.Function) {
  const { cluster } = yield* Database

  yield* lambda.bind`Database`({
    env: {
      ...databaseCaEnv,
      DATABASE_HOST: cluster.endpoint,
      DATABASE_PORT: Output.map(cluster.port, String),
      DATABASE_NAME: databaseName,
    },
  })
})

/**
 * `DATABASE_USER` and `DATABASE_PASSWORD` for the database's client in a Lambda, from the master
 * user's secret over a `GetSecretValue` binding, read once per environment where it runs; provided
 * over the init's settings, so the config hook never sees the read. At the deploy the init only
 * binds, and nothing reads them.
 */
export const DatabaseUserFromSecret = Layer.unwrap(
  Effect.gen(function* () {
    const { secret } = yield* Database
    const getSecretValue = yield* AWS.SecretsManager.GetSecretValue(secret)

    if (!globalThis.__ALCHEMY_RUNTIME__) return Layer.empty
    const { username, password } = yield* getSecretValue().pipe(
      Effect.flatMap(({ SecretString }) => decodeMasterUser(SecretString)),
      Effect.orDie,
      // The init runs in its environment's runtime context, which the binding's read needs.
      Effect.provide(RuntimeContext.phantom),
    )
    const userProvider = ConfigProvider.fromUnknown({
      DATABASE_USER: username,
      DATABASE_PASSWORD: password,
    })
    return ConfigProvider.layerAdd(userProvider, { asPrimary: true })
  }),
).pipe(Layer.provide(AWS.SecretsManager.GetSecretValueHttp))

/**
 * `PgClient` and `SqlClient` for a Lambda's init, one pool of `pool` for the environment's life,
 * on the database its bound settings and its secret's user name. At the deploy the init reads
 * neither: Alchemy's config hook would put what it reads in the Lambda's environment, so there it
 * gets a client that never connects, its pool opening a connection only on a statement. A setting
 * the environment lacks fails the init.
 */
export const layerPgClientFromBindings = (pool: PoolOptions) =>
  Effect.sync(() =>
    globalThis.__ALCHEMY_RUNTIME__
      ? layerPgClientFromConfig(pool)
      : PgClient.layer({ username: 'deploy' }),
  ).pipe(
    Layer.unwrap,
    // Built at the deploy too, where it binds the read of the secret.
    Layer.provide(DatabaseUserFromSecret),
    Layer.orDie,
  )

/**
 * `PgClient` and `SqlClient` whose pool Alchemy opens on an invocation's first statement and closes
 * when the invocation settles: a frozen Lambda keeps no socket, and none keeps the database awake.
 * The settings are read on that statement, so the deploy reads none, from the provider of the
 * layer's build, which holds the secret's user (`DatabaseUserFromSecret`), whatever context the
 * invocation runs in.
 */
export const PgClientPerInvocation = Layer.unwrap(
  Effect.gen(function* () {
    const settings = yield* ConfigProvider.ConfigProvider
    const url = databaseConfig.pipe(
      Effect.map(buildDatabaseUrl),
      Effect.provideService(ConfigProvider.ConfigProvider, settings),
    )
    return SQL.PostgresLayer({ url })
  }),
).pipe(Layer.provide(DatabaseUserFromSecret))
