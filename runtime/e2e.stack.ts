import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Effect, Redacted } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

import { Database } from '#runtime/resources/database.resource'
import { PostgresDatabase } from '#runtime/resources/postgres-database'

/** The cluster's master user, fixed: this stack only ever runs on floci. */
export const e2eMasterUser = { username: 'app', password: Redacted.make('e2e-floci-only') }

/**
 * The e2e run's cluster, shaped as the app's, with no migrations: the run's setup migrates a
 * template on it, which each test copies its own database from.
 */
class E2eDatabase extends PostgresDatabase('database', {
  databaseName: Database.databaseName,
  localMasterUser: e2eMasterUser,
}) {}

/**
 * The e2e run's stage: the app's database cluster and its network. Its queues and bucket are each
 * test's own.
 */
export default Alchemy.Stack(
  `${ResourceName.project}-e2e`,
  { providers: AWS.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const { cluster } = yield* E2eDatabase
    return { endpointAddress: cluster.endpoint, endpointPort: cluster.port }
  }),
)
