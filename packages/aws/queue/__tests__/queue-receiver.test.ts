import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Deferred, Effect, Fiber, Layer, Ref, Schema } from 'effect'

import { QueueConsumer } from '#aws/queue/queue.consumer'
import { QueueReceiver } from '#aws/queue/queue-receiver'

class Pinged extends Schema.TaggedClass<Pinged>()('Pinged', { ping: Schema.String }) {
  static readonly queue = { name: 'pinged', schema: this }
}

const queueUrl = 'http://sqs.test/000000000000/pinged-a1b2'

/** A message of the queue, a `Pinged` of `ping`. */
const buildMessage = (ping: string) => ({
  MessageId: ping,
  ReceiptHandle: `receipt-${ping}`,
  Body: JSON.stringify({ _tag: 'Pinged', ping }),
})

/**
 * SQS handing out `batches` in order, then waiting on the next receive for good, and recording the
 * URL of each call in `asked`.
 */
const layerSqs = (
  batches: ReadonlyArray<Array<ReturnType<typeof buildMessage>>>,
  asked: Ref.Ref<ReadonlyArray<string | undefined>>,
) => {
  const left = Ref.makeUnsafe(batches)
  return Layer.mock(SQSService, {
    receiveMessage: ({ QueueUrl }) =>
      Ref.update(asked, Arr.append(QueueUrl)).pipe(
        Effect.andThen(Ref.modify(left, (all) => [Arr.head(all), Arr.drop(all, 1)])),
        Effect.flatMap((found) => Effect.fromOption(found)),
        Effect.catch(() => Effect.never),
        Effect.map((Messages) => ({ Messages, $metadata: {} })),
      ),
    deleteMessageBatch: ({ QueueUrl }) =>
      Ref.update(asked, Arr.append(QueueUrl)).pipe(
        Effect.as({ Successful: [], Failed: [], $metadata: {} }),
      ),
  })
}

describe('QueueReceiver.poll', () => {
  it.effect('runs a worker on each batch of the queue at the URL given', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<string | undefined>>([])
      const handled = yield* Deferred.make<string>()
      const worker = QueueConsumer.make(Pinged, [
        QueueConsumer.on(Pinged, ({ ping }) => Deferred.succeed(handled, ping)),
      ])

      const polling = yield* QueueReceiver.poll(queueUrl, (event) => worker.consume(event)).pipe(
        Effect.provide(layerSqs([[buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      const ping = yield* Deferred.await(handled)
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
      assert.deepStrictEqual(Arr.dedupe(yield* Ref.get(asked)), [queueUrl])
    }),
  )

  it.effect('handles a later batch while an earlier batch is still being handled', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<string | undefined>>([])
      const handled = yield* Deferred.make<string>()
      const worker = QueueConsumer.make(Pinged, [
        QueueConsumer.on(Pinged, ({ ping }) =>
          ping === 'slow' ? Effect.never : Deferred.succeed(handled, ping),
        ),
      ])

      const polling = yield* QueueReceiver.poll(queueUrl, (event) => worker.consume(event)).pipe(
        Effect.provide(layerSqs([[buildMessage('slow')], [buildMessage('quick')]], asked)),
        Effect.forkChild,
      )
      const ping = yield* Deferred.await(handled)
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'quick')
    }),
  )
})
