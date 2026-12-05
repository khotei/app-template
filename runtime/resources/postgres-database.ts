import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import * as Output from 'alchemy/Output'
import { defaultProviderMode, type ProviderMode } from 'alchemy/ProviderMode'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { ConfigProvider, Duration, Effect, Layer, Option, Redacted, Schema } from 'effect'

import { type DatabaseConfig, databaseConfig } from '@app-template/kernel/config'

import { EffectClass } from '#runtime/resources/effect-class'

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

/** A cluster's master user. */
export interface MasterUser {
  readonly username: string
  readonly password: Redacted.Redacted<string>
}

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
const buildMasterUserSecret = (user: MasterUser) =>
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
 * What a cluster's secret is made from, by the mode its stage runs in: `localMasterUser`'s on
 * floci, fixed, so a process under `make dev` takes it as plain settings; left out on AWS, which
 * never gets it, as the cluster's helper generates the password there.
 */
export const buildMasterUserSecretByMode = (
  localMasterUser: MasterUser,
): Effect.Effect<Pick<AWS.RDS.AuroraProps, 'secret'>> =>
  Effect.map(defaultProviderMode, (mode) =>
    mode === 'local' ? buildMasterUserSecret(localMasterUser) : {},
  )

/** The database's URL from its settings, asking for the certificate verified. */
export const buildDatabaseUrl = ({ host, port, database, username, password }: DatabaseConfig) => {
  const url = new URL(`postgresql://${host}:${port}/${database}`)
  url.username = encodeURIComponent(username)
  url.password = encodeURIComponent(Redacted.value(password))
  url.searchParams.set('sslmode', 'verify-full')
  return Redacted.make(url.href)
}

/**
 * The CAs a Lambda that connects trusts: the Lambda Node runtime's own bundle, which holds RDS's,
 * as Node 20 and later load none of it by default.
 */
const lambdaCaEnv = { NODE_EXTRA_CA_CERTS: '/var/runtime/ca-cert.pem' } as const

/** What a Postgres database is made of. */
export interface PostgresDatabaseProps {
  /** The one database of the cluster. */
  readonly databaseName: string
  /** The cluster's master user on floci, a user and password in the source; AWS never gets it. */
  readonly localMasterUser: MasterUser
  /** The folder of the migrations each deploy applies from the deployer's machine; none, none. */
  readonly migrations?: string
}

/**
 * The base class of a Postgres database, declared as
 * `class <Name> extends PostgresDatabase(id, props) {}` (`EffectClass`): `yield* <Name>` declares
 * an Aurora Serverless v2 cluster on Postgres 18 with its network, its master user in a secret,
 * fixed on floci and generated on AWS, and returns the cluster's parts. Its statics keep the
 * database's name, and hand a consumer what it connects with: a Lambda its binding (`bind`) and
 * its client (`layerPgClient`), a process on the host its settings (`hostEnv`).
 */
export const PostgresDatabase = <const Id extends string>(
  id: Id,
  { databaseName, localMasterUser, migrations }: PostgresDatabaseProps,
) => {
  const database = Effect.gen(function* () {
    // Public subnets behind an internet gateway, no NAT, and the Postgres port open to any
    // address, as the Lambdas that connect run outside any VPC.
    const network = yield* AWS.EC2.Network('network', { cidrBlock: '10.0.0.0/16' })
    const access = yield* AWS.EC2.SecurityGroup(`${id}-access`, {
      vpcId: network.vpcId,
      ingress: [{ ipProtocol: 'tcp', fromPort: 5432, toPort: 5432, cidrIpv4: '0.0.0.0/0' }],
    })
    const mode = yield* defaultProviderMode
    // Applied from this machine at each deploy; drizzle-kit's own history is converted once.
    const migrationProps = Option.fromUndefinedOr(migrations).pipe(
      Option.match({
        onNone: () => ({}),
        onSome: (folder) => ({ migrations: folder, migrationsTransport: 'direct' as const }),
      }),
    )
    const secret = yield* buildMasterUserSecretByMode(localMasterUser)

    return yield* AWS.RDS.Aurora(id, {
      subnetIds: network.publicSubnetIds,
      securityGroupIds: [access.groupId],
      databaseName,
      // Postgres 18 needs its parameter group's family named, or floci starts its default 16.
      engineVersion: '18',
      parameterGroup: { family: 'aurora-postgresql18' },
      // A consumer connects over Postgres's protocol through its pool, never the Data API.
      dataApi: false,
      instance: { dbInstanceClass: 'db.serverless', publiclyAccessible: true },
      cluster: { serverlessV2ScalingConfiguration: capacityByMode[mode] },
      ...secret,
      ...migrationProps,
    })
  })

  /**
   * Binds into `lambda`'s environment the database's address and name, as the settings name
   * them, and the CAs its certificate chains to; the master user is its secret's, which the
   * Lambda reads at start (`layerPgClient`).
   */
  const bind = Effect.fnUntraced(function* (lambda: AWS.Lambda.Function) {
    const { cluster } = yield* database

    yield* lambda.bind`Database`({
      env: {
        ...lambdaCaEnv,
        DATABASE_HOST: cluster.endpoint,
        DATABASE_PORT: Output.map(cluster.port, (port) => String(port)),
        DATABASE_NAME: databaseName,
      },
    })
  })

  /**
   * The database's settings for a process on the host: the cluster's address, the database's
   * name and the fixed master user the cluster has on floci. The address also reads the writer,
   * which applies the migrations as it is made: Alchemy starts a `Command.Dev` once every
   * resource its props read is ready, and the cluster alone is ready seconds before its writer on
   * a fresh stage, where a process started then finds no table.
   */
  const hostEnv = Effect.gen(function* () {
    const { cluster, writer } = yield* database

    return {
      DATABASE_HOST: Output.all(cluster.endpoint, writer.migrationsHashes).pipe(
        Output.map(([endpoint]) => endpoint),
      ),
      DATABASE_PORT: Output.map(cluster.port, (port) => String(port)),
      DATABASE_NAME: databaseName,
      DATABASE_USER: localMasterUser.username,
      DATABASE_PASSWORD: localMasterUser.password,
    }
  })

  /**
   * `DATABASE_USER` and `DATABASE_PASSWORD` for the database's client in a Lambda, from the
   * master user's secret over a `GetSecretValue` binding, read once per environment where it
   * runs; provided over the init's settings, so the config hook never sees the read. At the
   * deploy the init only binds, and nothing reads them.
   */
  const UserFromSecret = Layer.unwrap(
    Effect.gen(function* () {
      const { secret } = yield* database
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
   * `PgClient` and `SqlClient` for a Lambda's init, whose pool Alchemy opens on an invocation's
   * first statement and closes when the invocation settles: a frozen Lambda keeps no socket, and
   * none keeps the database awake, so a connection waits up to 45 s for one that wakes.
   * The settings are read on that statement, so the deploy reads none, from the provider of the
   * layer's build, which holds the secret's user (`UserFromSecret`), whatever context the
   * invocation runs in.
   */
  const layerPgClient = Layer.unwrap(
    Effect.gen(function* () {
      const settings = yield* ConfigProvider.ConfigProvider
      const url = databaseConfig.pipe(
        Effect.map((config) => buildDatabaseUrl(config)),
        Effect.provideService(ConfigProvider.ConfigProvider, settings),
      )
      return SQL.PostgresLayer({ url, connectTimeout: Duration.seconds(45) })
    }),
  ).pipe(Layer.provide(UserFromSecret))

  return EffectClass(`PostgresDatabase<${id}>`, database, {
    databaseName,
    bind,
    hostEnv,
    layerPgClient,
  })
}
