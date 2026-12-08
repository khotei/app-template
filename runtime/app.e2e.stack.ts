import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Effect } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

import { PostgresDatabase } from '#runtime/common/postgres-database'
import { DatabaseAurora } from '#runtime/resources/database-aurora.resource'

/**
 * The e2e run's cluster, shaped as the app's, with no migrations: the run's setup migrates a
 * template on it, which each test copies its own database from.
 */
class E2eDatabase extends PostgresDatabase('database', {
  databaseName: DatabaseAurora.databaseName,
}) {}

/**
 * The e2e run's stage: the app's database cluster and its network, and the master user's URL of
 * its database. Its queues and bucket are each test's own.
 */
export default Alchemy.Stack(
  `${ResourceName.project}-e2e`,
  { providers: AWS.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const { url } = yield* E2eDatabase
    return { url }
  }),
)
