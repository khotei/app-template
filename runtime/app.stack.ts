import * as AWS from '@alchemy.run/aws'
import * as Alchemy from 'alchemy'
import { Stage } from 'alchemy/Stage'
import { Effect, Layer, Record } from 'effect'

import { ResourceName } from '@app-template/kernel/aws'
import { AlchemyStage, type StageKind } from '@app-template/kernel/config'

import ApiFunction, { ApiSettings } from '#runtime/functions/api.function'
import WebFunction from '#runtime/functions/web.function'
import { WorkerSettings } from '#runtime/functions/worker/worker.init'
import { WorkerFunctions } from '#runtime/functions/worker/worker-functions'
import { Database } from '#runtime/resources/database.resource'
import { Queues } from '#runtime/resources/queue.resource'
import { Attachments } from '#runtime/resources/s3.resource'

/** Where a stage's state lives, by its kind: AWS's store, or this tree's `.alchemy/`. */
const stateByKind = {
  deploy: () => AWS.state(),
  dev: () => Alchemy.localState(),
} as const satisfies Record<StageKind, () => Layer.Any>

/**
 * The stage's state store. The stage's kind tells them apart, not dev mode: the CLI's `destroy`
 * and `drift` run a floci stage in live mode.
 */
const StateByStage = Layer.unwrap(
  Effect.gen(function* () {
    const stage = yield* Stage
    return stateByKind[AlchemyStage.buildKind(stage)]()
  }),
)

export default Alchemy.Stack(
  ResourceName.project,
  {
    providers: AWS.providers(),
    state: StateByStage,
  },
  Effect.gen(function* () {
    const queues = yield* Effect.all(Queues)
    const workers = yield* Effect.all(WorkerFunctions).pipe(Effect.provide(WorkerSettings))
    const attachments = yield* Attachments
    const database = yield* Database
    const api = yield* ApiFunction.pipe(Effect.provide(ApiSettings))
    const web = yield* WebFunction
    // The web's URL cannot reach the api the same way: a `WebFunction` has no `precreate`, so
    // Alchemy refuses the cycle on a deploy that creates or replaces both, as a fresh stage does.
    yield* web.bind`Env(${api})`({ env: { API_URL: api.url } })

    return {
      webUrl: web.url,
      apiUrl: api.url,
      queueUrls: Record.map(queues, (queue) => queue.queueUrl),
      workerFunctions: Record.map(workers, (worker) => worker.functionName),
      bucketName: attachments.bucketName,
      databaseEndpoint: database.cluster.endpoint,
    }
  }),
)
