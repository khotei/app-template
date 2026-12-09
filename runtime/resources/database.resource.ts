import type * as RDS from '@alchemy.run/aws/RDS'
import type { PgClient } from '@effect/sql-pg'
import { defaultProviderMode, type ProviderMode } from 'alchemy/ProviderMode'
import { Stage } from 'alchemy/Stage'
import { Effect } from 'effect'

import { AlchemyStage, type StageKind } from '@app-template/kernel/config'
import { migrationsFolder } from '@app-template/kernel/data/migrations'

import { AuroraDatabase } from '#runtime/templates/aurora-database.template'

/**
 * The cluster's capacity in ACUs by the mode its stage runs in: awake on floci (`alchemy dev`
 * and the tests), paused after five idle minutes on AWS.
 */
const capacityByMode = {
  local: { MinCapacity: 0.5, MaxCapacity: 4 },
  live: { MinCapacity: 0, MaxCapacity: 4, SecondsUntilAutoPause: 300 },
} as const satisfies Record<ProviderMode, RDS.DBClusterProps['serverlessV2ScalingConfiguration']>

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

/**
 * The app's Postgres, whose one database the app's tables live in, the migrations applied at each
 * deploy, its capacity by the mode its stage runs in, its certificate checked by the stage's kind.
 */
export class Database extends AuroraDatabase('database', {
  databaseName: 'app_template',
  migrations: migrationsFolder,
  capacity: Effect.gen(function* () {
    const mode = yield* defaultProviderMode
    return capacityByMode[mode]
  }),
  ssl: Effect.gen(function* () {
    const stage = yield* Stage
    return sslByKind[AlchemyStage.buildKind(stage)]
  }),
}) {}
