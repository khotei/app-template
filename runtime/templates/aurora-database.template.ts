import type { PgClient } from '@effect/sql-pg'
import { Effect, Redacted, Schema, Struct, UndefinedOr } from 'effect'

import * as EC2 from '@alchemy.run/aws/EC2'
import * as RDS from '@alchemy.run/aws/RDS'
import * as SecretsManager from '@alchemy.run/aws/SecretsManager'
import * as Output from 'alchemy/Output'
import * as Random from 'alchemy/Random'

import { EffectClass } from '#runtime/common/effect-class'

/**
 * A cluster's host, which Alchemy types optional and sets once the cluster is available: decoded
 * as the stack reads it, so a deploy that got none dies naming it and never builds a URL of
 * `undefined`.
 */
const ClusterEndpoint = Schema.String.annotate({ identifier: 'the cluster endpoint' })
/** A cluster's port, optional and decoded as its host is. */
const ClusterPort = Schema.Number.annotate({ identifier: 'the cluster port' })

/** The name of a cluster's master user. */
const masterUsername = 'app'

/** A cluster's master user. */
export interface MasterUser {
  readonly username: string
  readonly password: Redacted.Redacted<string>
}

/** The cluster's master user, as the JSON of its secret holds it. */
const MasterUser = Schema.fromJsonString(
  Schema.Struct({ password: Schema.String, username: Schema.String }),
)

/** What a cluster's master user is written as: its secret's JSON and its URL. */
export class AuroraMasterUser {
  /** The JSON of a cluster's secret, which `RDS.Connect` reads, holding its master user. */
  static readonly buildSecretString = (user: MasterUser) =>
    Redacted.make(
      Schema.encodeSync(MasterUser)({
        password: Redacted.value(user.password),
        username: user.username,
      }),
    )

  /** The URL of `user` on the database `databaseName` at `host:port`, its certificate verified. */
  static readonly buildDatabaseUrl = ({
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
}

/** What an Aurora database is made of; an effect among them runs where its value is read. */
export interface AuroraDatabaseProps<RCapacity, RSsl> {
  /** The one database of the cluster. */
  readonly databaseName: string
  /** The folder of the migrations each deploy applies from the deployer's machine; none, none. */
  readonly migrations?: string
  /** The cluster's capacity in ACUs, read as the cluster is declared. */
  readonly capacity: Effect.Effect<
    NonNullable<RDS.DBClusterProps['serverlessV2ScalingConfiguration']>,
    never,
    RCapacity
  >
  /** How a Lambda's pool checks the database's certificate, read as its client is built. */
  readonly ssl: Effect.Effect<PgClient.PgPoolConfig['ssl'], never, RSsl>
}

/**
 * The template of an Aurora database on Postgres, an instance declared as
 * `class <Name> extends AuroraDatabase(id, props) {}` (`EffectClass`): `yield* <Name>` declares
 * an Aurora Serverless v2 cluster on Postgres 18 with its network, its master user in a secret,
 * the password an `Alchemy.Random` the stage's state keeps, and returns the cluster's parts with
 * `url`, the master user's URL, on floci and AWS alike, and `lambdaEnv`, what a Lambda that
 * connects sets. Its instance gives what differs by where it runs, `capacity` and `ssl`, as
 * effects. Its statics keep its props: what a Lambda's client takes beside it
 * (`DatabaseClient.layerClientFromAurora`), the database's name and `ssl`, its certificate check,
 * and `capacity`, which a cluster shaped as another reads.
 */
export const AuroraDatabase = <const Id extends string, RCapacity, RSsl>(
  id: Id,
  { databaseName, migrations, capacity, ssl }: AuroraDatabaseProps<RCapacity, RSsl>,
) => {
  const database = Effect.gen(function* () {
    /*
     * Public subnets behind an internet gateway, no NAT, and the Postgres port open to any
     * address, as the Lambdas that connect run outside any VPC.
     */
    const network = yield* EC2.Network('network', { cidrBlock: '10.0.0.0/16' })
    const access = yield* EC2.SecurityGroup(`${id}-access`, {
      ingress: [{ cidrIpv4: '0.0.0.0/0', fromPort: 5432, ipProtocol: 'tcp', toPort: 5432 }],
      vpcId: network.vpcId,
    })
    const scaling = yield* capacity
    // Applied from this machine at each deploy; drizzle-kit's own history is converted once.
    const migrationProps = UndefinedOr.map(migrations, (folder) => ({
      migrations: folder,
      migrationsTransport: 'direct' as const,
    }))
    const password = yield* Random.Random(`${id}-password`)
    const secret = yield* SecretsManager.Secret(`${id}-secret`, {
      secretString: password.text.pipe(
        Output.map((password) =>
          AuroraMasterUser.buildSecretString({ password, username: masterUsername }),
        ),
      ),
    })

    const aurora = yield* RDS.Aurora(id, {
      cluster: { serverlessV2ScalingConfiguration: scaling },
      // A consumer connects over Postgres's protocol through its pool, never the Data API.
      dataApi: false,
      databaseName,
      engineVersion: '18',
      instance: { dbInstanceClass: 'db.serverless', publiclyAccessible: true },
      // Postgres 18 needs its parameter group's family named, or floci starts its default 16.
      parameterGroup: { family: 'aurora-postgresql18' },
      // The secret given whole: Aurora's own `secretString` takes no output.
      secret: { resource: secret },
      securityGroupIds: [access.groupId],
      subnetIds: network.publicSubnetIds,
      ...migrationProps,
    })
    /*
     * Read through the writer, which applies the migrations as it is made, so a reader of `url`
     * waits for them: the cluster alone is ready seconds before its writer on a fresh stage.
     */
    const url = Output.all(
      aurora.cluster.endpoint.pipe(
        Output.mapEffect((endpoint) =>
          Schema.decodeUnknownEffect(ClusterEndpoint)(endpoint).pipe(Effect.orDie),
        ),
      ),
      aurora.cluster.port.pipe(
        Output.mapEffect((port) =>
          Schema.decodeUnknownEffect(ClusterPort)(port).pipe(Effect.orDie),
        ),
      ),
      password.text,
      aurora.writer.migrationsHashes,
    ).pipe(
      Output.map(([host, port, password]) =>
        AuroraMasterUser.buildDatabaseUrl({
          databaseName,
          host,
          port,
          user: { password, username: masterUsername },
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

    return { ...aurora, lambdaEnv, secret, url }
  })

  return EffectClass(`AuroraDatabase<${id}>`, database, { capacity, databaseName, ssl })
}
