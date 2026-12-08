import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import { Array as Arr, Config, ConfigProvider, Effect, Layer, Ref } from 'effect'

import { QueueSender } from '#aws/queue/queue.sender'
import { QueueError } from '#aws/queue/queue-error'

const queueUrl = 'http://sqs.test/000000000000/pinged-a1b2'

/** SQS recording the URL and the body of each message sent in `sent`. */
const layerSqs = (
  sent: Ref.Ref<ReadonlyArray<readonly [string | undefined, string | undefined]>>,
) =>
  Layer.mock(SQSService, {
    sendMessage: ({ QueueUrl, MessageBody }) =>
      Ref.update(sent, Arr.append([QueueUrl, MessageBody] as const)).pipe(
        Effect.as({ $metadata: {} }),
      ),
  })

describe('QueueSender.layerSqs', () => {
  it.effect('sends a body to the URL its queue name maps to', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<
        ReadonlyArray<readonly [string | undefined, string | undefined]>
      >([])

      yield* Effect.gen(function* () {
        const sender = yield* QueueSender
        yield* sender.send('pinged', '{"ping":"p1"}')
      }).pipe(
        Effect.provide(
          QueueSender.layerSqs({ pinged: queueUrl }).pipe(Layer.provide(layerSqs(sent))),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [[queueUrl, '{"ping":"p1"}']])
    }),
  )

  it.effect('fails with a QueueError for a queue name it holds no URL for', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<
        ReadonlyArray<readonly [string | undefined, string | undefined]>
      >([])

      const error = yield* Effect.gen(function* () {
        const sender = yield* QueueSender
        return yield* sender.send('other', '{}')
      }).pipe(
        Effect.provide(
          QueueSender.layerSqs({ pinged: queueUrl }).pipe(Layer.provide(layerSqs(sent))),
        ),
        Effect.flip,
      )

      assert.instanceOf(error, QueueError)
      assert.deepStrictEqual(yield* Ref.get(sent), [])
    }),
  )
})

describe('QueueSender.layerSqsConfig', () => {
  it.effect('sends a body to the URL the Config of its queue name reads', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<
        ReadonlyArray<readonly [string | undefined, string | undefined]>
      >([])

      yield* Effect.gen(function* () {
        const sender = yield* QueueSender
        yield* sender.send('pinged', '{"ping":"p1"}')
      }).pipe(
        Effect.provide(
          QueueSender.layerSqsConfig({ pinged: Config.String('PINGED_QUEUE_URL') }).pipe(
            Layer.provide([
              layerSqs(sent),
              ConfigProvider.layer(ConfigProvider.fromUnknown({ PINGED_QUEUE_URL: queueUrl })),
            ]),
          ),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [[queueUrl, '{"ping":"p1"}']])
    }),
  )
})
