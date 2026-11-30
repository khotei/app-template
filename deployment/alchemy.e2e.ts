import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Effect, Redacted } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

import { FlociImage } from '#deployment/platform/floci-image'
import { databaseProps } from '#deployment/postgres/postgres.resource'

/** The instance's master password, fixed: this stack only ever runs on floci. */
export const e2eMasterUserPassword = Redacted.make('e2e-floci-only')

/**
 * The e2e run's stage: the database instance alone, which each test copies its own database
 * from. Its queues and bucket are each test's own.
 */
export default Alchemy.Stack(
  ResourceName.project,
  { providers: AWS.providers(), state: Alchemy.localState(), secrets: [FlociImage] },
  Effect.gen(function* () {
    const database = yield* AWS.RDS.DBInstance('database', {
      ...databaseProps,
      masterUserPassword: e2eMasterUserPassword,
    })
    return { endpointAddress: database.endpointAddress, endpointPort: database.endpointPort }
  }),
)
