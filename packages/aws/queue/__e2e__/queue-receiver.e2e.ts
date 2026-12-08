import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Effect, Queue, Ref } from 'effect'

import { generateStage, SqsClientTest } from '@app-template/packages/aws/testing/e2e'

import type { SqsEvent } from '#aws/queue/queue.consumer'
import { QueueReceiver } from '#aws/queue/queue-receiver'

/**
 * A queue of the test's own, deleted with its scope. Its visibility is 0 s, so a message the
 * receiver left undeleted is received again on its next receive.
 */
const createQueue = Effect.gen(function* () {
  const sqs = yield* SQSService
  const { QueueUrl } = yield* Effect.acquireRelease(
    sqs.createQueue({ QueueName: generateStage(), Attributes: { VisibilityTimeout: '0' } }),
    ({ QueueUrl }) => sqs.deleteQueue({ QueueUrl }).pipe(Effect.orDie),
  )
  return yield* Effect.fromNullishOr(QueueUrl)
})

const readBodies = (event: SqsEvent) => Arr.map(event.Records, ({ body }) => body)

// Live: SQS long-polls in real time.
describe('QueueReceiver.poll', () => {
  it.live('runs consume on each batch of the queue at the URL, then deletes the batch', () =>
    Effect.gen(function* () {
      const sqs = yield* SQSService
      const url = yield* createQueue
      const batches = yield* Queue.unbounded<SqsEvent>()

      yield* QueueReceiver.poll(url, (event) =>
        Queue.offer(batches, event).pipe(Effect.as({ batchItemFailures: [] })),
      ).pipe(Effect.orDie, Effect.forkScoped)
      yield* sqs.sendMessage({ QueueUrl: url, MessageBody: 'first' })
      const first = yield* Queue.take(batches)
      yield* sqs.sendMessage({ QueueUrl: url, MessageBody: 'second' })
      const second = yield* Queue.take(batches)

      assert.deepStrictEqual([readBodies(first), readBodies(second)], [['first'], ['second']])
    }).pipe(Effect.provide(SqsClientTest)),
  )

  it.live('leaves a message its consume reported failed, so the queue delivers it again', () =>
    Effect.gen(function* () {
      const sqs = yield* SQSService
      const url = yield* createQueue
      const batches = yield* Queue.unbounded<SqsEvent>()
      const failFirst = yield* Ref.make(true)

      yield* QueueReceiver.poll(url, (event) =>
        Queue.offer(batches, event).pipe(
          Effect.andThen(Ref.getAndSet(failFirst, false)),
          Effect.map((failed) => ({
            batchItemFailures: failed
              ? Arr.map(event.Records, ({ messageId }) => ({ itemIdentifier: messageId }))
              : [],
          })),
        ),
      ).pipe(Effect.orDie, Effect.forkScoped)
      yield* sqs.sendMessage({ QueueUrl: url, MessageBody: 'flaky' })
      const first = yield* Queue.take(batches)
      const second = yield* Queue.take(batches)

      assert.deepStrictEqual([readBodies(first), readBodies(second)], [['flaky'], ['flaky']])
    }).pipe(Effect.provide(SqsClientTest)),
  )
})
