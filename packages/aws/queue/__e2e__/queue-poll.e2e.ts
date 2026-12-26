import { SQSService } from '@effect-aws/client-sqs'

import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Queue as EffectQueue, Ref, Schedule } from 'effect'

import { QueuePoll } from '#aws/queue/queue-poll'
import type { SqsEvent } from '#aws/queue/sqs-event'
import { SqsClientTest } from '#testing/aws/e2e/aws.test-layer'
import { createQueue } from '#testing/aws/e2e/queue.test-util'

/** No visibility of its own, so a message the poll hands back is received again at once. */
const redelivering = { Attributes: { VisibilityTimeout: '0' } }

const readBodies = (event: SqsEvent) => Arr.map(event.Records, ({ body }) => body)

// Live: SQS long-polls in real time.
describe('QueuePoll.poll', () => {
  it.live('runs consume on each batch of the queue at the URL, then deletes the batch', () =>
    Effect.gen(function* () {
      const sqs = yield* SQSService
      const url = yield* createQueue('polled')
      const batches = yield* EffectQueue.unbounded<SqsEvent>()
      const countLeft = sqs
        .getQueueAttributes({
          AttributeNames: ['ApproximateNumberOfMessages', 'ApproximateNumberOfMessagesNotVisible'],
          QueueUrl: url,
        })
        .pipe(
          Effect.map(({ Attributes }) => ({
            hidden: Number(Attributes?.ApproximateNumberOfMessagesNotVisible),
            visible: Number(Attributes?.ApproximateNumberOfMessages),
          })),
        )

      yield* QueuePoll.poll(url, (event) =>
        EffectQueue.offer(batches, event).pipe(Effect.as({ batchItemFailures: [] })),
      ).pipe(Effect.orDie, Effect.forkScoped)
      yield* sqs.sendMessage({ MessageBody: 'first', QueueUrl: url })
      const first = yield* EffectQueue.take(batches)
      yield* sqs.sendMessage({ MessageBody: 'second', QueueUrl: url })
      const second = yield* EffectQueue.take(batches)

      // Within ten seconds, as a batch left undeleted stays hidden for 30.
      const left = yield* countLeft.pipe(
        Effect.repeat({
          schedule: Schedule.spaced('100 millis'),
          until: ({ hidden, visible }) => hidden + visible === 0,
        }),
        Effect.timeout('10 seconds'),
      )
      assert.deepStrictEqual([readBodies(first), readBodies(second)], [['first'], ['second']])
      assert.deepStrictEqual(left, { hidden: 0, visible: 0 })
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
