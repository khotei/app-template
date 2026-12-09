import * as EC2 from '@alchemy.run/aws/EC2'
import * as RDS from '@alchemy.run/aws/RDS'
import * as SecretsManager from '@alchemy.run/aws/SecretsManager'
import type { PgClient } from '@effect/sql-pg'
import * as Output from 'alchemy/Output'
import { defaultProviderMode, type ProviderMode } from 'alchemy/ProviderMode'
import * as Random from 'alchemy/Random'
import { Stage } from 'alchemy/Stage'
import { Effect, Option, Redacted, Schema, Struct } from 'effect'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import { EffectClass } from '#runtime/common/effect-class'

/**
 * The cluster's capacity in ACUs by the mode its stage runs in: awake on floci (`alchemy dev`
 * and the tests), paused after five idle minutes on AWS.
 */
const capacityByMode = {
  local: { MinCapacity: 0.5, MaxCapacity: 4 },
  live: { MinCapacity: 0, MaxCapacity: 4, SecondsUntilAutoPause: 300 },
} as const satisfies Record<ProviderMode, RDS.DBClusterProps['serverlessV2ScalingConfiguration']>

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

/** The JSON of a cluster's secret, which `RDS.Connect` reads, holding its master user. */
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
 * How a Lambda's pool checks the database's certificate, by its stage's kind: against the CAs it
 * trusts on a deploy; not on a tree's stage.
 *
 * WORKAROUND(no issue): a Lambda in floci runs in floci's container, which trusts no CA of
 * floci's (`RDS.Connect`'s URL asks no check either); it goes when floci's Lambdas trust its CA.
 */
const sslByKind = {
  deploy: true,
  dev: { rejectUnauthorized: false },
} as const satisfies Record<StageKind, PgClient.PgPoolConfig['ssl']>

/** What an Aurora database is made of. */
export interface AuroraDatabaseProps {
  /** The one database of the cluster. */
  readonly databaseName: string
  /** The folder of the migrations each deploy applies from the deployer's machine; none, none. */
  readonly migrations?: string
}

/**
 * The template of an Aurora database on Postgres, an instance declared as
 * `class <Name> extends AuroraDatabase(id, props) {}` (`EffectClass`): `yield* <Name>` declares
 * an Aurora Serverless v2 cluster on Postgres 18 with its network, its master user in a secret,
 * the password an `Alchemy.Random` the stage's state keeps, and returns the cluster's parts with
 * `url`, the master user's URL, on floci and AWS alike, and `lambdaEnv`, what a Lambda that
 * connects sets. Its statics keep what a Lambda's client takes beside it
 * (`DatabaseClient.layerClientFromAurora`): the database's name and `ssl`, its certificate check.
 */
export const AuroraDatabase = <const Id extends string>(
  id: Id,
  { databaseName, migrations }: AuroraDatabaseProps,
) => {
  const database = Effect.gen(function* () {
    // Public subnets behind an internet gateway, no NAT, and the Postgres port open to any
    // address, as the Lambdas that connect run outside any VPC.
    const network = yield* EC2.Network('network', { cidrBlock: '10.0.0.0/16' })
    const access = yield* EC2.SecurityGroup(`${id}-access`, {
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
    const password = yield* Random.Random(`${id}-password`)
    const secret = yield* SecretsManager.Secret(`${id}-secret`, {
      secretString: password.text.pipe(
        Output.map((password) =>
          buildMasterUserSecretString({ username: masterUsername, password }),
        ),
      ),
    })

    const aurora = yield* RDS.Aurora(id, {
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
    // Read through the writer, which applies the migrations as it is made, so a reader of `url`
    // waits for them: the cluster alone is ready seconds before its writer on a fresh stage.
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

    /**
     * What a Lambda that connects sets: the CAs it trusts, the Lambda Node runtime's own bundle,
     * which holds RDS's, as Node 20 and later load none of it by default; and the count of the
     * migrations the writer applied, which orders the Lambda's update after them.
     */
    const lambdaEnv = {
      NODE_EXTRA_CA_CERTS: '/var/runtime/ca-cert.pem',
      SCHEMA_VERSION: aurora.writer.migrationsHashes.pipe(
        Output.map((hashes) => String(Struct.keys(hashes).length)),
      ),
    }

    return { ...aurora, secret, url, lambdaEnv }
  })

  /** How a Lambda's pool checks the database's certificate, by the kind of the stage it runs on. */
  const ssl = Effect.gen(function* () {
    const stage = yield* Stage
    return sslByKind[AlchemyStage.buildKind(stage)]
  })

  return EffectClass(`AuroraDatabase<${id}>`, database, {
    databaseName,
    ssl,
  })
}
