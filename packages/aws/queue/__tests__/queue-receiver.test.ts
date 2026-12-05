import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Effect, Layer, Ref, Schema } from 'effect'

import { QueueReceiver } from '#aws/queue/queue-receiver'
import { QueueWorker } from '#aws/queue/queue-worker'

class Pinged extends Schema.TaggedClass<Pinged>()('Pinged', { ping: Schema.String }) {
  static readonly queue = { name: 'pinged', schema: this }
}

const queueUrl = 'http://sqs.test/000000000000/pinged-a1b2'

describe('QueueReceiver.poll', () => {
  it.effect('runs a worker on each batch of the queue at the URL given', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<string | undefined>>([])
      const handled = yield* Ref.make<ReadonlyArray<string>>([])
      const batches = yield* Ref.make([
        [{ MessageId: 'm1', ReceiptHandle: 'r1', Body: '{"_tag":"Pinged","ping":"p1"}' }],
      ])
      const sqs = Layer.mock(SQSService, {
        receiveMessage: ({ QueueUrl }) =>
          Ref.update(asked, (all) => Arr.append(all, QueueUrl)).pipe(
            Effect.andThen(Ref.modify(batches, (left) => [Arr.head(left), Arr.drop(left, 1)])),
            Effect.flatMap((found) => Effect.fromOption(found)),
            Effect.orDie,
            Effect.map((Messages) => ({ Messages, $metadata: {} })),
          ),
        deleteMessageBatch: ({ QueueUrl }) =>
          Ref.update(asked, (all) => Arr.append(all, QueueUrl)).pipe(
            Effect.as({ Successful: [], Failed: [], $metadata: {} }),
          ),
      })
      const worker = QueueWorker.make(Pinged, [
        QueueWorker.on(Pinged, ({ ping }) => Ref.update(handled, (all) => Arr.append(all, ping))),
      ])

      yield* QueueReceiver.poll(queueUrl, (event) => worker.consume(event)).pipe(
        Effect.exit,
        Effect.provide(sqs),
      )

      assert.deepStrictEqual(yield* Ref.get(handled), ['p1'])
      assert.deepStrictEqual(yield* Ref.get(asked), [queueUrl, queueUrl, queueUrl])
    }),
  )
})
