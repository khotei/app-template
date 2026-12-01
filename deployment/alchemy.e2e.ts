import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Effect, Redacted } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

import { databaseProps } from '#deployment/postgres/postgres.resource'

/** The cluster's master user, fixed: this stack only ever runs on floci. */
export const e2eMasterUser = { username: 'app', password: Redacted.make('e2e-floci-only') }

/**
 * The e2e run's stage: the app's database cluster and its network, which each test copies its
 * own database from. Its queues and bucket are each test's own.
 */
export default Alchemy.Stack(
  `${ResourceName.project}-e2e`,
  { providers: AWS.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    const props = yield* databaseProps
    const { cluster } = yield* AWS.RDS.Aurora('database', {
      ...props,
      secret: {
        secretString: Redacted.make(
          JSON.stringify({
            username: e2eMasterUser.username,
            password: Redacted.value(e2eMasterUser.password),
          }),
        ),
      },
    })
    return { endpointAddress: cluster.endpoint, endpointPort: cluster.port }
  }),
)
