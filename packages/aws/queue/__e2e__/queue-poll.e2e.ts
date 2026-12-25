import { SQSService } from '@effect-aws/client-sqs'

import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Queue as EffectQueue, Ref } from 'effect'

import { QueuePoll } from '#aws/queue/queue-poll'
import type { SqsEvent } from '#aws/queue/sqs-event'
import { SqsClientTest } from '#testing/aws/e2e/aws.test-layer'
import { createQueue } from '#testing/aws/e2e/queue.test-util'

/** No visibility, so a message the receiver left undeleted is received again on its next receive. */
const redelivering = { Attributes: { VisibilityTimeout: '0' } }

const readBodies = (event: SqsEvent) => Arr.map(event.Records, ({ body }) => body)

// Live: SQS long-polls in real time.
describe('QueuePoll.poll', () => {
  it.live('runs consume on each batch of the queue at the URL, then deletes the batch', () =>
    Effect.gen(function* () {
      const sqs = yield* SQSService
      const url = yield* createQueue('polled', redelivering)
      const batches = yield* EffectQueue.unbounded<SqsEvent>()

      yield* QueuePoll.poll(url, (event) =>
        EffectQueue.offer(batches, event).pipe(Effect.as({ batchItemFailures: [] })),
      ).pipe(Effect.orDie, Effect.forkScoped)
      yield* sqs.sendMessage({ MessageBody: 'first', QueueUrl: url })
      const first = yield* EffectQueue.take(batches)
      yield* sqs.sendMessage({ MessageBody: 'second', QueueUrl: url })
      const second = yield* EffectQueue.take(batches)

      assert.deepStrictEqual([readBodies(first), readBodies(second)], [['first'], ['second']])
    }).pipe(Effect.provide(SqsClientTest)),
  )

  it.live('leaves a message its consume reported failed, so the queue delivers it again', () =>
    Effect.gen(function* () {
      const sqs = yield* SQSService
      const url = yield* createQueue('polled', redelivering)
      const batches = yield* EffectQueue.unbounded<SqsEvent>()
      const failFirst = yield* Ref.make(true)

      yield* QueuePoll.poll(url, (event) =>
        EffectQueue.offer(batches, event).pipe(
          Effect.andThen(Ref.getAndSet(failFirst, false)),
          Effect.map((failed) => ({
            batchItemFailures: failed
              ? Arr.map(event.Records, ({ messageId }) => ({ itemIdentifier: messageId }))
              : [],
          })),
        ),
      ).pipe(Effect.orDie, Effect.forkScoped)
      yield* sqs.sendMessage({ MessageBody: 'flaky', QueueUrl: url })
      const first = yield* EffectQueue.take(batches)
      const second = yield* EffectQueue.take(batches)

      assert.deepStrictEqual([readBodies(first), readBodies(second)], [['flaky'], ['flaky']])
    }).pipe(Effect.provide(SqsClientTest)),
  )
})
