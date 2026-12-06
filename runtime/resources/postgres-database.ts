import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import * as Output from 'alchemy/Output'
import { defaultProviderMode, type ProviderMode } from 'alchemy/ProviderMode'
import { Effect, Option, Redacted, Schema } from 'effect'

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

/** The name of a cluster's master user. */
const masterUsername = 'app'

/** A cluster's master user. */
export interface MasterUser {
  readonly username: string
  readonly password: Redacted.Redacted<string>
}

/** The cluster's master user, as the JSON of its secret holds it. */
const MasterUser = Schema.fromJsonString(
  Schema.Struct({ username: Schema.String, password: Schema.String }),
)

/** The JSON of a cluster's secret, which `AWS.RDS.Connect` reads, holding its master user. */
export const buildMasterUserSecretString = (user: MasterUser) =>
  Redacted.make(
    Schema.encodeSync(MasterUser)({
      username: user.username,
      password: Redacted.value(user.password),
    }),
  )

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
  /** The folder of the migrations each deploy applies from the deployer's machine; none, none. */
  readonly migrations?: string
}

/**
 * The base class of a Postgres database, declared as
 * `class <Name> extends PostgresDatabase(id, props) {}` (`EffectClass`): `yield* <Name>` declares
 * an Aurora Serverless v2 cluster on Postgres 18 with its network, its master user in a secret,
 * the password an `Alchemy.Random` the stage's state keeps, and returns the cluster's parts with
 * `url`, the master user's URL, on floci and AWS alike. Its statics keep the database's name and
 * the CAs a Lambda that connects with `url` binds (`lambdaCaEnv`).
 */
export const PostgresDatabase = <const Id extends string>(
  id: Id,
  { databaseName, migrations }: PostgresDatabaseProps,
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
    const password = yield* Alchemy.Random(`${id}-password`)
    const secret = yield* AWS.SecretsManager.Secret(`${id}-secret`, {
      secretString: password.text.pipe(
        Output.map((password) =>
          buildMasterUserSecretString({ username: masterUsername, password }),
        ),
      ),
    })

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
      // The secret given whole: Aurora's own `secretString` takes no output.
      secret: { resource: secret },
      ...migrationProps,
    })
    // Read through the writer, which applies the migrations as it is made: Alchemy starts a
    // `Command.Dev` once every resource its props read is ready, and the cluster alone is ready
    // seconds before its writer on a fresh stage, where a process started then finds no table.
    // Set: a cluster AWS or floci reports as available has its address.
    const url = Output.all(
      aurora.cluster.endpoint.as<string>(),
      aurora.cluster.port.as<number>(),
      password.text,
      aurora.writer.migrationsHashes,
    ).pipe(
      Output.map(([host, port, password]) =>
        buildUserDatabaseUrl({
          host,
          port,
          databaseName,
          user: { username: masterUsername, password },
        }),
      ),
    )

    return { ...aurora, url }
  })

  return EffectClass(`PostgresDatabase<${id}>`, database, {
    databaseName,
    lambdaCaEnv,
  })
}
