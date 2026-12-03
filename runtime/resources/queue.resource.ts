import * as AWS from '@alchemy.run/aws'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, ConfigProvider, Duration, Effect, Layer, pipe, Record } from 'effect'

import { type QueueName, ResourceName, resources } from '@app-template/kernel/aws'
import type { Resources } from '@app-template/packages/aws'
import { QueueUrl } from '@app-template/packages/aws/queue'

import { SqsServiceFromConfig } from '#runtime/clients/sqs.client'

/**
 * A queue of the inventory with its dead-letter queue, which takes a message once it was
 * delivered `maxReceiveCount` times unacknowledged.
 */
const Queue = ({ name, maxReceiveCount, visibilityTimeoutSeconds }: Resources['queues'][string]) =>
  Effect.gen(function* () {
    const deadLetter = yield* AWS.SQS.Queue(ResourceName.buildDeadLetter(name), {})
    return yield* AWS.SQS.Queue(name, {
      visibilityTimeout: Duration.seconds(visibilityTimeoutSeconds),
      redrivePolicy: { deadLetterTargetArn: deadLetter.queueArn, maxReceiveCount },
    })
  })

/** Every queue of the inventory, by its name. */
export const Queues: Record<QueueName, ReturnType<typeof Queue>> = pipe(
  Object.values(resources.queues),
  Arr.map((queue) => [queue.name, Queue(queue)] as const),
  Record.fromEntries,
)

/**
 * Grants `lambda` the send to every queue, each queue's URL bound into its environment under the
 * variable an event's queue reads it by.
 */
export const bindQueueSends = Effect.fnUntraced(function* (lambda: AWS.Lambda.Function) {
  const queues = yield* Effect.all(Queues)

  yield* lambda.bind`SendEvents`({
    env: Record.mapEntries(queues, (queue, name) => [QueueUrl.buildKey(name), queue.queueUrl]),
    policyStatements: [
      {
        Effect: 'Allow',
        Action: ['sqs:SendMessage'],
        Resource: pipe(
          queues,
          Record.values,
          Arr.map((queue) => queue.queueArn),
        ),
      },
    ],
  })
})

/** An empty URL per queue, as the deploy's init reads them. */
const unboundQueueUrls = ConfigProvider.fromUnknown(
  pipe(
    Queues,
    Record.keys,
    Arr.map((name) => [QueueUrl.buildKey(name), ''] as const),
    Record.fromEntries,
  ),
  { preserveEmptyStrings: true },
)

/**
 * The SQS client and every queue's URL for an event's queue in a Lambda's init: where it runs, read
 * from the environment, which `bindQueueSends` fills. At the deploy the init reads neither: Alchemy's
 * config hook would put what it reads in the Lambda's environment, over the bound URLs, so there it
 * gets a client that never sends and an empty URL per queue.
 */
export const SqsFromBindings = Effect.sync(() =>
  globalThis.__ALCHEMY_RUNTIME__
    ? SqsServiceFromConfig
    : Layer.mergeAll(
        SQSService.layer({}),
        ConfigProvider.layerAdd(unboundQueueUrls, { asPrimary: true }),
      ),
).pipe(Layer.unwrap)
