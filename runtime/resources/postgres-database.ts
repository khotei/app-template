import * as AWS from '@alchemy.run/aws'
import * as SQL from '@alchemy.run/sql/Postgres'
import * as Output from 'alchemy/Output'
import { defaultProviderMode, type ProviderMode } from 'alchemy/ProviderMode'
import { RuntimeContext } from 'alchemy/RuntimeContext'
import { Duration, Effect, Exit, Layer, Option, Redacted, Schema } from 'effect'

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

/**
 * The secret of a fixed master user, as `AWS.RDS.Aurora` takes it, its value the JSON
 * `AWS.RDS.Connect` reads.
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
 * floci, fixed, so a process under `make dev` takes the database's `url` from the stack; left out
 * on AWS, which never gets it, as the cluster's helper generates the password there.
 */
export const buildMasterUserSecretByMode = (
  localMasterUser: MasterUser,
): Effect.Effect<Pick<AWS.RDS.AuroraProps, 'secret'>> =>
  Effect.map(defaultProviderMode, (mode) =>
    mode === 'local' ? buildMasterUserSecret(localMasterUser) : {},
  )

/**
 * The database's URL from Alchemy's connection to it, asking for the certificate verified, which
 * `AWS.RDS.Connect`'s own URL leaves unchecked (`sslmode=no-verify`).
 */
export const buildDatabaseUrl = ({ url }: Pick<AWS.RDS.ConnectionInfo, 'url'>) => {
  const verified = new URL(Redacted.value(url))
  verified.searchParams.set('sslmode', 'verify-full')
  return Redacted.make(verified.href)
}

/** The URL of `user` on the database `databaseName` at `host:port`, its certificate verified. */
export const buildUserDatabaseUrl = ({
  host,
  port,
  databaseName,
  user,
}: {
  readonly host: string
  readonly port: number
  readonly databaseName: string
  readonly user: MasterUser
}) => {
  const url = new URL(`postgresql://${host}:${port}/${databaseName}`)
  url.username = user.username
  url.password = Redacted.value(user.password)
  return buildDatabaseUrl({ url: Redacted.make(url.href) })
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
 * fixed on floci and generated on AWS, and returns the cluster's parts with `url`, the URL a
 * process on the host connects with. `url` names `localMasterUser`, so it holds on floci alone,
 * where `app.dev.stack.ts`, its one reader, runs: a deployed Lambda never takes it, as it would put
 * the password in the Lambda's plain environment and the stage's state, and connects through
 * `layerPgClient`. Its statics keep the database's name and hand a Lambda its client
 * (`layerPgClient`).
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

    const aurora = yield* AWS.RDS.Aurora(id, {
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
    // Read through the writer, which applies the migrations as it is made: Alchemy starts a
    // `Command.Dev` once every resource its props read is ready, and the cluster alone is ready
    // seconds before its writer on a fresh stage, where a process started then finds no table.
    // Set: a cluster AWS or floci reports as available has its address.
    const url = Output.all(
      aurora.cluster.endpoint.as<string>(),
      aurora.cluster.port.as<number>(),
      aurora.writer.migrationsHashes,
    ).pipe(
      Output.map(([host, port]) =>
        buildUserDatabaseUrl({ host, port, databaseName, user: localMasterUser }),
      ),
    )

    return { ...aurora, url }
  })

  /**
   * `PgClient` and `SqlClient` for a Lambda's init, on Alchemy's `RDS.Connect` binding, which
   * grants the read of the cluster's secret and resolves the address and the master user from it,
   * once per environment where it runs, as a failed read is not kept. Alchemy opens the pool on
   * an invocation's first statement and closes it when the invocation settles: a frozen Lambda
   * keeps no socket, and none keeps the database awake, so a connection waits up to 45 s for one
   * that wakes. At the deploy the init binds the CAs its certificate chains to and reads nothing.
   */
  const layerPgClient = Layer.unwrap(
    Effect.gen(function* () {
      const { cluster, secret } = yield* database
      const connect = yield* AWS.RDS.Connect(cluster, { secret, database: databaseName })
      const bind = yield* AWS.AWSBindings.Bind
      if (!globalThis.__ALCHEMY_RUNTIME__) yield* bind`DatabaseCertificates`({ env: lambdaCaEnv })

      const url = yield* connect.pipe(
        Effect.map(buildDatabaseUrl),
        // The binding's read needs the runtime context, which the invocation runs in.
        Effect.provide(RuntimeContext.phantom),
        Effect.cachedWithTTL((exit) => (Exit.isSuccess(exit) ? Duration.infinity : Duration.zero)),
      )
      return SQL.PostgresLayer({ url, connectTimeout: Duration.seconds(45) })
    }),
  ).pipe(Layer.provide(AWS.RDS.ConnectHttp))

  return EffectClass(`PostgresDatabase<${id}>`, database, {
    databaseName,
    layerPgClient,
  })
}
