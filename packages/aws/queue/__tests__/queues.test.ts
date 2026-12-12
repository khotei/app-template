import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Config,
  ConfigProvider,
  Context,
  Data,
  Deferred,
  Duration,
  Effect,
  Fiber,
  Layer,
  Order,
  pipe,
  Ref,
  Schema,
} from 'effect'

import { MessageQueue } from '#aws/queue/message-queue'
import { Queues } from '#aws/queue/queues'

const delivery = { visibilityTimeout: Duration.seconds(30), maxReceiveCount: 3 }

class Pinged extends Schema.TaggedClass<Pinged>()('Pinged', { id: Schema.String }) {}
class Ponged extends Schema.TaggedClass<Ponged>()('Ponged', { id: Schema.String }) {}

class PingedQueue extends MessageQueue.Class<PingedQueue>()('pinged', {
  message: Pinged,
  ...delivery,
}) {}

class PongedQueue extends MessageQueue.Class<PongedQueue>()('ponged', {
  message: Ponged,
  ...delivery,
}) {}

/** A second queue named as `PingedQueue`. */
class RepingedQueue extends MessageQueue.Class<RepingedQueue>()('pinged', {
  message: Ponged,
  ...delivery,
}) {}

/** A queue left out of `TestQueues`. */
class OtherQueue extends MessageQueue.Class<OtherQueue>()('other', {
  message: Pinged,
  ...delivery,
}) {}

const TestQueues = Queues.make(PingedQueue, PongedQueue)

const urls = { pinged: 'http://sqs.test/0/pinged', ponged: 'http://sqs.test/0/ponged' }

/** A service the handlers read, as a module's services. */
class Replies extends Context.Service<Replies, { readonly label: string }>()(
  '@app-template/packages/aws/queue/Replies',
) {}

/** A leaf `Replies` reaches, which the host provides, as the database's client. */
class Store extends Context.Service<Store, { readonly builds: Ref.Ref<number> }>()(
  '@app-template/packages/aws/queue/Store',
) {}

class StoreError extends Data.TaggedError('StoreError')<{ readonly reason: string }> {}

/** `Replies` over `Store`, counting its builds, failing as `Store` may. */
const RepliesLayer = Layer.effect(
  Replies,
  Effect.gen(function* () {
    const { builds } = yield* Store
    const n = yield* Ref.updateAndGet(builds, (count) => count + 1)
    if (n < 0) return yield* new StoreError({ reason: 'never' })
    return { label: `build ${n}` }
  }),
)

/** SQS handing out each queue's one message once, then nothing, deleting every message. */
const layerSqsOnce = (bodies: Map<string, string>) =>
  Layer.mock(SQSService, {
    getQueueAttributes: () => Effect.succeed({ Attributes: {}, $metadata: {} }),
    receiveMessage: ({ QueueUrl = '' }) => {
      const Body = bodies.get(QueueUrl)
      bodies.delete(QueueUrl)
      return pipe(
        Body,
        Effect.fromNullishOr,
        Effect.map((found) => ({
          Messages: [{ MessageId: QueueUrl, Body: found }],
          $metadata: {},
        })),
        Effect.catch(() => Effect.never),
      )
    },
    changeMessageVisibilityBatch: () =>
      Effect.succeed({ Successful: [], Failed: [], $metadata: {} }),
    deleteMessageBatch: () => Effect.succeed({ Successful: [], Failed: [], $metadata: {} }),
  })

describe('Queues.make', () => {
  it('refuses at compile time two queues of one name', () => {
    // @ts-expect-error two queues share the name `pinged`: two handlers would share one key
    void Queues.make(PingedQueue, RepingedQueue)
  })
})

describe('Queues.map', () => {
  it('gives one value per queue, by its name', () => {
    assert.deepStrictEqual(
      TestQueues.map((queue) => queue.visibilityTimeout),
      { pinged: delivery.visibilityTimeout, ponged: delivery.visibilityTimeout },
    )
  })
})

describe('Queues.handle', () => {
  it('refuses at compile time a queue not in the list, handled twice, or of another message', () => {
    // @ts-expect-error `notInTheList`: `other` is no queue of the list
    void TestQueues.handle(OtherQueue, () => Effect.void)
    void TestQueues.handle(PingedQueue, () => Effect.void)
      // @ts-expect-error `handledTwice`: `pinged` has its handler
      .handle(PingedQueue, () => Effect.void)
    // @ts-expect-error a handler of another queue's message
    void TestQueues.handle(PongedQueue, (message: Pinged) => Effect.succeed(message))
    // Off around the case alone: `@ts-expect-error` takes tsc's error, never the plugin's.
    // @effect-diagnostics missingEffectError:off
    // @ts-expect-error a handler that fails: it settles every error or dies
    void TestQueues.handle(PingedQueue, () => Effect.fail('boom'))
    // @effect-diagnostics missingEffectError:on
  })

  it('refuses at compile time a poll or a consume while a queue has no handler', () => {
    const partial = TestQueues.handle(PingedQueue, () => Effect.void)
    // @ts-expect-error `noHandlerFor`: `ponged` has no handler
    void partial.poll(urls)
    // @ts-expect-error `noHandlerFor`: `ponged` has no handler
    void partial.consume(PingedQueue, Effect.never)
  })
})

describe('QueueHandlers.poll', () => {
  it.effect(
    "polls each queue at its URL, by its handler, over one build of the handlers' services",
    () =>
      Effect.gen(function* () {
        const builds = yield* Ref.make(0)
        const seen = yield* Ref.make<ReadonlyArray<string>>([])
        const handled = yield* Deferred.make<void>()
        const record = Effect.fnUntraced(function* (value: string) {
          const { label } = yield* Replies
          const all = yield* Ref.updateAndGet(seen, Arr.append(`${label} ${value}`))
          if (all.length === 2) yield* Deferred.succeed(handled, undefined)
        })
        const handlers = TestQueues.handle(PingedQueue, ({ id }) => record(`ping ${id}`))
          .handle(PongedQueue, ({ id }) => record(`pong ${id}`))
          .provide(RepliesLayer)
        const bodies = new Map([
          [urls.pinged, JSON.stringify({ _tag: 'Pinged', id: 'm1' })],
          [urls.ponged, JSON.stringify({ _tag: 'Ponged', id: 'm2' })],
        ])

        const polling = yield* handlers
          .poll(urls)
          .pipe(
            Effect.provide([layerSqsOnce(bodies), Layer.succeed(Store, { builds })]),
            Effect.forkChild,
          )
        yield* Deferred.await(handled)
        yield* Fiber.interrupt(polling)

        assert.strictEqual(yield* Ref.get(builds), 1)
        assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), [
          'build 1 ping m1',
          'build 1 pong m2',
        ])
      }),
  )

  it("fails only with its services' errors, requires their leaves and a URL for every queue", () => {
    const poll = TestQueues.handle(PingedQueue, () => Effect.void)
      .handle(
        PongedQueue,
        Effect.fnUntraced(function* () {
          yield* Replies
        }),
      )
      .provide(RepliesLayer)
      .poll(urls)
    const typed: Effect.Effect<void, StoreError, Store | SQSService> = poll
    // @effect-diagnostics missingEffectError:off
    // @ts-expect-error the poll's error is `StoreError` alone: SQS's are defects
    const unsettled: Effect.Effect<void, never, Store | SQSService> = poll
    // @effect-diagnostics missingEffectError:on
    void [typed, unsettled]

    const handlers = TestQueues.handle(PingedQueue, () => Effect.void).handle(
      PongedQueue,
      () => Effect.void,
    )
    // @ts-expect-error `ponged` has no URL
    void handlers.poll({ pinged: urls.pinged })
  })
})

describe('Queues.layerSendFromUrls', () => {
  it('refuses at compile time a record without the URL of every queue', () => {
    // @ts-expect-error `ponged` has no URL: its sends would have nowhere to go
    void TestQueues.layerSendFromUrls({ pinged: urls.pinged })
  })
})

describe('Queues.decodeUrls', () => {
  it.effect('reads the URL of every queue, and fails on a queue the record lacks', () =>
    Effect.gen(function* () {
      const config = TestQueues.decodeUrls(Config.Record(Schema.String, Schema.String, 'URLS'))
      const read = (record: string) => config.parse(ConfigProvider.fromUnknown({ URLS: record }))

      const decoded = yield* read(`pinged=${urls.pinged},ponged=${urls.ponged},other=x`)
      const error = yield* read(`pinged=${urls.pinged}`).pipe(Effect.flip)

      assert.deepStrictEqual(decoded, urls)
      assert.strictEqual(error._tag, 'ConfigError')
    }),
  )
})

describe('Queues.fromConfig', () => {
  it.effect('reads the queue its variable names, and fails on a name of no queue', () =>
    Effect.gen(function* () {
      const config = TestQueues.fromConfig('WORKER_QUEUE')
      const read = (name: string) =>
        config.parse(ConfigProvider.fromUnknown({ WORKER_QUEUE: name }))

      const queue = yield* read('ponged')
      const error = yield* read('other').pipe(Effect.flip)

      assert.strictEqual(queue, PongedQueue)
      assert.strictEqual(error._tag, 'ConfigError')
    }),
  )
})
