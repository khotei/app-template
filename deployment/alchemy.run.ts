import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Config, Effect, Record } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'

import { Database } from '#deployment/postgres/postgres.resource'
import { Queues } from '#deployment/queue/queue.resource'
import { Attachments } from '#deployment/s3/s3.resource'

/** Where the processes run: `host`, as processes on this machine under `alchemy dev`. */
export const AppCompute = Config.Literals(['host'], 'APP_COMPUTE')

export default Alchemy.Stack(
  ResourceName.project,
  { providers: AWS.providers(), state: Alchemy.localState() },
  Effect.gen(function* () {
    yield* AppCompute

    const queues = yield* Effect.all(Queues)
    const attachments = yield* Attachments
    const database = yield* Database

    return {
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.endpointAddress,
    }
  }),
)
