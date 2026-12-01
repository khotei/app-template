import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Context, Effect, Exit, Layer, Schema, UndefinedOr } from 'effect'

import { awsConfig } from '@app-template/kernel/config'
import {
  type QueueDefinition,
  QueueError,
  type QueueSender,
} from '@app-template/packages/aws/queue'

import { StageQueueSender } from '#kernel/aws/aws.client'
import { resources } from '#kernel/aws/resources/resources'
import { ResourceName } from '#kernel/aws/resources/resources-naming'
import { AwsTest } from '#testing/aws/e2e/aws.test-layer'

/** A message shaped as a user message's event, since the kernel knows no module's queues. */
class SampleMessage extends Schema.Class<SampleMessage>('SampleMessage')({
  chatId: Schema.String,
}) {}

/** On a queue every stage provisions, so the sender sends to its real queue. */
const sampleQueue = {
  name: resources.queues.userMessageCreated.name,
  schema: SampleMessage,
} satisfies QueueDefinition<typeof SampleMessage>

/** The sample queue's sender, as a module declares one per queue. */
class SampleQueue extends Context.Service<SampleQueue, QueueSender<SampleMessage>>()(
  '@app-template/kernel/aws/__e2e__/SampleQueue',
) {
  static readonly queue = sampleQueue
}

const SampleQueueTest = StageQueueSender.layer(SampleQueue).pipe(Layer.provideMerge(AwsTest))

const send = Effect.gen(function* () {
  const sender = yield* SampleQueue
  return yield* sender.send(new SampleMessage({ chatId: '0192d4e0-7b3a-7c00-8000-000000000030' }))
})

const queueUrl = Effect.gen(function* () {
  const { stage } = yield* awsConfig
  const sqs = yield* SQSService

  return yield* sqs
    .getQueueUrl({ QueueName: ResourceName.build(stage, sampleQueue.name) })
    .pipe(Effect.flatMap(({ QueueUrl }) => Effect.fromNullishOr(QueueUrl)))
})

/** The messages on the sample queue within `waitSeconds`, each body parsed. */
const receive = (waitSeconds: number) =>
  Effect.gen(function* () {
    const sqs = yield* SQSService
    const url = yield* queueUrl

    const { Messages } = yield* sqs.receiveMessage({
      QueueUrl: url,
      WaitTimeSeconds: waitSeconds,
    })
    return UndefinedOr.match(Messages, {
      onUndefined: () => [],
      onDefined: Arr.map((message) => JSON.parse(UndefinedOr.getOrThrow(message.Body))),
    })
  })

// Live: SQS long-polls in real time.
describe('StageQueueSender', { concurrent: false }, () => {
  it.live("a sent queue message reaches the stage's queue", () =>
    Effect.gen(function* () {
      yield* send
      const received = yield* receive(10)

      assert.deepStrictEqual(received, [{ chatId: '0192d4e0-7b3a-7c00-8000-000000000030' }])
    }).pipe(Effect.provide(SampleQueueTest)),
  )

  it.live('a send SQS refuses fails with one QueueError, and the next looks the URL up again', () =>
    Effect.gen(function* () {
      const { stage } = yield* awsConfig
      const sqs = yield* SQSService
      const url = yield* queueUrl
      yield* sqs.deleteQueue({ QueueUrl: url })

      const refused = yield* Effect.flip(send)
      yield* sqs.createQueue({ QueueName: ResourceName.build(stage, sampleQueue.name) })
      const resent = yield* Effect.exit(send)

      assert.instanceOf(refused, QueueError)
      assert.notInstanceOf(refused.cause, QueueError)
      assert.isTrue(Exit.isSuccess(resent))
    }).pipe(Effect.provide(SampleQueueTest)),
  )
})
