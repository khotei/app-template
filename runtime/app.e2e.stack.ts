import { Effect } from 'effect'

import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'

import { projectName } from '#runtime/common/resource-name'
import { Database } from '#runtime/resources/database.resource'
import { AuroraDatabase } from '#runtime/templates/aurora-database.template'

/**
 * The e2e run's cluster, shaped as the app's, its database's name, capacity and certificate check
 * the app's, with no migrations: the run's setup migrates a template database on it, which each
 * test copies its own database from.
 */
class E2eDatabase extends AuroraDatabase('database', {
  capacity: Database.capacity,
  databaseName: Database.databaseName,
  ssl: Database.ssl,
}) {}

/**
 * The e2e run's stage: the app's database cluster and its network, and the master user's URL of
 * its database. Its queues and bucket are each test's own.
 */
export default Alchemy.Stack(
  `${projectName}-e2e`,
  { providers: AWS.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const { url } = yield* E2eDatabase
    return { url }
  }),
)
