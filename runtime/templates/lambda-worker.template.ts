import * as Lambda from '@alchemy.run/aws/Lambda'
import type { QueueEventSource } from '@alchemy.run/aws/SQS/QueueEventSource'
import type { PlatformServices } from 'alchemy/Platform'
import { type Config, Duration, Effect, type Layer } from 'effect'

import type { QueueClass } from '@app-template/packages/aws/queue'

import { SQSQueue } from '#runtime/templates/sqs-queue.template'

/** The variable that names a worker Lambda's queue, which its entry picks its Lambda by. */
export const workerQueueKey = 'WORKER_QUEUE'

/**
 * A queue with its handler, as a list of handlers maps each (`Handled<…>` of
 * `@app-template/packages/aws/queue`): its run on the event source of the queue `declare`
 * declares, over `leaves`, requiring no more than a Lambda's init provides and the event source.
 */
interface LambdaWorkerHandled<ROut, E2, RIn, InitReq> {
  readonly queue: QueueClass
  readonly consume: (
    declare: typeof SQSQueue,
    leaves: Layer.Layer<ROut, E2, RIn>,
  ) => Effect.Effect<void, Config.ConfigError, InitReq | QueueEventSource>
}

/** What a worker Lambda takes beside its queue's handler. */
interface LambdaWorkerProps<ROut, E2, RIn, REnv> {
  /** The entry its bundle runs, the file whose default export builds the Lambda of its queue. */
  readonly main: string
  /** The leaves the handler's services are built over, once per environment. */
  readonly leaves: Layer.Layer<ROut, E2, RIn>
  /** The variables it sets beside its queue's, an Effect so a resource it reads orders it. */
  readonly env: Effect.Effect<Record<string, unknown>, never, REnv>
}

/**
 * The template of the Lambda that runs `handled`'s handler on its queue's event source, one
 * message per invocation, over `leaves`, built with the handler's services once per environment,
 * on the scope of the Lambda's init, called for each element of a list of handlers:
 * `LambdaWorker(handled, props)`. Its logical id is `worker-<queue>`. An invocation is interrupted
 * at `timeout`, a minute below its queue's visibility, and a failed handling's tail runs in the
 * margin, inside that minute, so the queue delivers no message again while its handling runs.
 */
export const LambdaWorker = <
  ROut,
  E2,
  RIn,
  InitReq extends Lambda.FunctionServices | PlatformServices,
  REnv,
>(
  handled: LambdaWorkerHandled<ROut, E2, RIn, InitReq>,
  { main, leaves, env }: LambdaWorkerProps<ROut, E2, RIn, REnv>,
) =>
  Lambda.Function(
    `worker-${handled.queue.queueName}`,
    Effect.gen(function* () {
      const variables = yield* env
      return {
        main,
        functionUrl: false,
        memorySize: 256,
        timeout: Duration.subtract(handled.queue.visibilityTimeout, Duration.minutes(1)),
        timeoutMargin: Duration.seconds(10),
        env: { ...variables, [workerQueueKey]: handled.queue.queueName },
      }
    }),
    handled
      .consume((queue) => SQSQueue(queue), leaves)
      .pipe(Effect.provide(Lambda.QueueEventSource)),
  )
