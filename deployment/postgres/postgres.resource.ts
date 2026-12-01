import * as AWS from '@alchemy.run/aws'
import { defaultProviderMode, type ProviderMode } from 'alchemy/ProviderMode'
import { Effect } from 'effect'

import { migrationsFolder } from '@app-template/kernel/data'

/** The one database of the cluster, which the app's tables live in. */
export const databaseName = 'app_template'

/**
 * The cluster's network: public subnets behind an internet gateway, no NAT, and its Postgres
 * port open to any address, as the Lambdas that connect run outside any VPC.
 */
const DatabaseNetwork = Effect.gen(function* () {
  const network = yield* AWS.EC2.Network('network', { cidrBlock: '10.0.0.0/16' })
  const access = yield* AWS.EC2.SecurityGroup('database-access', {
    vpcId: network.vpcId,
    ingress: [{ ipProtocol: 'tcp', fromPort: 5432, toPort: 5432, cidrIpv4: '0.0.0.0/0' }],
  })
  return { subnetIds: network.publicSubnetIds, securityGroupIds: [access.groupId] }
})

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
  const network = yield* DatabaseNetwork
  const mode = yield* defaultProviderMode

  return {
    ...network,
    databaseName,
    engineVersion: '18',
    parameterGroup: { family: 'aurora-postgresql18' },
    // A reply's transaction lives minutes, past what the Data API holds open.
    dataApi: false,
    instance: { dbInstanceClass: 'db.serverless', publiclyAccessible: true },
    cluster: { serverlessV2ScalingConfiguration: capacityByMode[mode] },
  } satisfies AWS.RDS.AuroraProps
})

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
