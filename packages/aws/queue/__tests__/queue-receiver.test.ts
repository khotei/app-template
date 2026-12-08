import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Cause, Deferred, Effect, Fiber, Layer, Ref, Schema } from 'effect'
import { TestClock } from 'effect/testing'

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

/** A call SQS took: its action, the queue's URL and the visibility it asked for. */
interface Asked {
  readonly action: 'receive' | 'delete' | 'hide'
  readonly url: string | undefined
  readonly visibility?: number | undefined
}

/**
 * SQS handing out `batches` in order, then waiting on the next receive for good, and recording
 * each call in `asked`; a batch of `'fail'` is a receive that fails, and a delete of the message
 * `undeletable` fails.
 */
const layerSqs = (
  batches: ReadonlyArray<Array<ReturnType<typeof buildMessage>> | 'fail'>,
  asked: Ref.Ref<ReadonlyArray<Asked>>,
) => {
  const left = Ref.makeUnsafe(batches)
  return Layer.mock(SQSService, {
    getQueueAttributes: () =>
      Effect.succeed({ Attributes: { VisibilityTimeout: '900' }, $metadata: {} }),
    receiveMessage: ({ QueueUrl, VisibilityTimeout }) =>
      Ref.update(
        asked,
        Arr.append<Asked>({ action: 'receive', url: QueueUrl, visibility: VisibilityTimeout }),
      ).pipe(
        Effect.andThen(Ref.modify(left, (all) => [Arr.head(all), Arr.drop(all, 1)])),
        Effect.flatMap((found) => Effect.fromOption(found)),
        Effect.catch(() => Effect.never),
        Effect.flatMap((Messages) =>
          Messages === 'fail'
            ? Effect.fail(new Cause.TimeoutError('receive refused'))
            : Effect.succeed(Messages),
        ),
        Effect.map((Messages) => ({ Messages, $metadata: {} })),
      ),
    changeMessageVisibilityBatch: ({ QueueUrl, Entries = [] }) =>
      Ref.update(
        asked,
        Arr.append<Asked>({
          action: 'hide',
          url: QueueUrl,
          visibility: Entries[0]?.VisibilityTimeout,
        }),
      ).pipe(Effect.as({ Successful: [], Failed: [], $metadata: {} })),
    deleteMessageBatch: ({ QueueUrl, Entries = [] }) =>
      Ref.update(asked, Arr.append<Asked>({ action: 'delete', url: QueueUrl })).pipe(
        Effect.andThen(
          Arr.some(Entries, ({ Id }) => Id === 'undeletable')
            ? Effect.fail(new Cause.TimeoutError('delete refused'))
            : Effect.succeed({ Successful: [], Failed: [], $metadata: {} }),
        ),
      ),
  })
}

describe('QueueReceiver.poll', () => {
  it.effect('runs a worker on each batch of the queue at the URL given', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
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
      const urls = Arr.map(yield* Ref.get(asked), ({ url }) => url)
      assert.deepStrictEqual(Arr.dedupe(urls), [queueUrl])
    }),
  )

  it.effect('handles a later batch while an earlier batch is still being handled', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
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

  it.effect(
    'hides a batch for a short time and hides it again while it is handled, so a stopped process gives it back soon',
    () =>
      Effect.gen(function* () {
        const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
        const worker = QueueConsumer.make(Pinged, [QueueConsumer.on(Pinged, () => Effect.never)])

        const polling = yield* QueueReceiver.poll(queueUrl, (event) => worker.consume(event)).pipe(
          Effect.provide(layerSqs([[buildMessage('slow')]], asked)),
          Effect.forkChild,
        )
        yield* TestClock.adjust('25 seconds')
        yield* Fiber.interrupt(polling)

        const calls = yield* Ref.get(asked)
        const received = Arr.filter(calls, ({ action }) => action === 'receive')
        const hidden = Arr.filter(calls, ({ action }) => action === 'hide')
        assert.isTrue(Arr.every(received, ({ visibility }) => visibility === 30))
        assert.deepStrictEqual(
          Arr.map(hidden, ({ visibility }) => visibility),
          [30, 30],
        )
      }),
  )

  it.effect('receives again after a receive fails', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const worker = QueueConsumer.make(Pinged, [
        QueueConsumer.on(Pinged, ({ ping }) => Deferred.succeed(handled, ping)),
      ])

      const polling = yield* QueueReceiver.poll(queueUrl, (event) => worker.consume(event)).pipe(
        Effect.provide(layerSqs(['fail', [buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      yield* TestClock.adjust('5 seconds')
      const ping = yield* Deferred.await(handled).pipe(Effect.raceFirst(Fiber.join(polling)))
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
    }),
  )

  it.effect('handles the next batch after a delete fails', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const worker = QueueConsumer.make(Pinged, [
        QueueConsumer.on(Pinged, ({ ping }) =>
          ping === 'undeletable' ? Effect.void : Deferred.succeed(handled, ping),
        ),
      ])

      const polling = yield* QueueReceiver.poll(queueUrl, (event) => worker.consume(event)).pipe(
        Effect.provide(layerSqs([[buildMessage('undeletable')], [buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      const ping = yield* Deferred.await(handled).pipe(Effect.raceFirst(Fiber.join(polling)))
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
    }),
  )
})
