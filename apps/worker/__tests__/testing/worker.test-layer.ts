import { BunHttpServer } from '@effect/platform-bun'
import { Array as Arr, Effect, Layer, Option, pipe, Record } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'

import { ResourceName } from '@app-template/kernel/aws'
import { awsConfig, MinimumLogLevelFromConfig, workerPort } from '@app-template/kernel/config'
import { Db, PostgresRepositories } from '@app-template/kernel/data'
import { PgClientFromConfig } from '@app-template/kernel/postgres'
import { QueueConsumer, SqsEvent } from '@app-template/packages/aws/queue'
import { Transaction } from '@app-template/packages/db'

import { WorkerHandlers } from '#worker/layer'

/**
 * `POST /events`: the batch MiniStack's SQS mapping hands the worker, run by the handler of the
 * queue it came from; a batch of a queue with none is a defect.
 */
export const WorkerEvents = HttpRouter.use(
  Effect.fnUntraced(function* (router) {
    const { stage } = yield* awsConfig
    const handlers = yield* WorkerHandlers
    const consumers = Record.mapKeys(handlers, (name) => ResourceName.build(stage, name))

    yield* router.add(
      'POST',
      '/events',
      Effect.gen(function* () {
        const event = yield* HttpServerRequest.schemaBodyJson(SqsEvent)
        const consume = yield* pipe(
          Arr.head(event.Records),
          Option.flatMap((record) =>
            Record.get(consumers, QueueConsumer.buildQueueName(record.eventSourceARN)),
          ),
          Effect.fromOption,
          Effect.orDie,
        )

        const response = yield* consume(event)
        return HttpServerResponse.jsonUnsafe(response)
      }),
    )
  }),
)

const BunHttpServerFromConfig = workerPort.pipe(
  Effect.map((port) => BunHttpServer.layer({ port })),
  Layer.unwrap,
)

/**
 * The worker served on its configured port over the clients its config builds but its assistant,
 * which the e2e stand scripts, for the e2e journey that runs it beside the api.
 */
export const WorkerProcess = HttpRouter.serve(WorkerEvents).pipe(
  Layer.provide([PostgresRepositories, Transaction.layer]),
  Layer.provide(Db.layer),
  Layer.provide(PgClientFromConfig),
  Layer.provide(BunHttpServerFromConfig),
  Layer.provide(MinimumLogLevelFromConfig),
)
