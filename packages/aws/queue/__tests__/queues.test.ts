import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Cause,
  Config,
  ConfigProvider,
  Context,
  Data,
  Deferred,
  Duration,
  Effect,
  Fiber,
  Layer,
  Number as Num,
  Order,
  Ref,
  Schema,
  Scope,
} from 'effect'
import { TestClock } from 'effect/testing'

import { recordLogs } from '@app-template/packages/testing'

import { MessageQueue } from '#aws/queue/message-queue'
import { Queues } from '#aws/queue/queues'
import { layerSqsDeliveringOnce } from '#testing/aws/queue/queue.test-fake'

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
class Database extends Context.Service<Database, { readonly builds: Ref.Ref<number> }>()(
  '@app-template/packages/aws/queue/Database',
) {}

class DatabaseError extends Data.TaggedError('DatabaseError')<{ readonly reason: string }> {}

/** `Replies` over `Database`, counting its builds, failing as `Database` may. */
const RepliesLayer = Layer.effect(
  Replies,
  Effect.gen(function* () {
    const { builds } = yield* Database
    const n = yield* Ref.updateAndGet(builds, (count) => Num.increment(count))
    if (n < 0) return yield* new DatabaseError({ reason: 'never' })
    return { label: `build ${n}` }
  }),
)

/** Both test queues with a handler that does nothing, over no service. */
const IdleHandlers = TestQueues.handle(PingedQueue, () => Effect.void).handle(
  PongedQueue,
  () => Effect.void,
)

describe('Queues.make', () => {
  it('refuses at compile time two queues of one name', () => {
    // @ts-expect-error two queues share the name `pinged`: two handlers would share one key
    void Queues.make(PingedQueue, RepingedQueue)
  })
})

describe('Queues.map', () => {
  it("gives one value per queue, in the list's order", () => {
    assert.deepStrictEqual(
      TestQueues.map((queue) => queue.queueName),
      ['pinged', 'ponged'],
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

  it('refuses at compile time a map or a pick while a queue has no handler', () => {
    const partial = TestQueues.handle(PingedQueue, () => Effect.void)
    // @ts-expect-error `noHandlerFor`: `ponged` has no handler
    void partial.map((handled) => handled)
    // @ts-expect-error `noHandlerFor`: `ponged` has no handler
    void partial.fromConfig('WORKER_QUEUE')
  })
})

describe('HandledQueue.poll', () => {
  it.effect(
    'polls its queue at the URL given, by its handler, over a build of the services of its own',
    () =>
      Effect.gen(function* () {
        const builds = yield* Ref.make(0)
        const seen = yield* Ref.make<ReadonlyArray<string>>([])
        const handled = yield* Deferred.make<void>()
        const record = Effect.fnUntraced(function* (value: string) {
          yield* Replies
          const all = yield* Ref.updateAndGet(seen, Arr.append(value))
          if (all.length === 2) yield* Deferred.succeed(handled, undefined)
        })
        const handlers = TestQueues.handle(PingedQueue, ({ id }) => record(`ping ${id}`))
          .handle(PongedQueue, ({ id }) => record(`pong ${id}`))
          .provide(RepliesLayer)
        const bodies = new Map([
          [urls.pinged, JSON.stringify({ _tag: 'Pinged', id: 'm1' })],
          [urls.ponged, JSON.stringify({ _tag: 'Ponged', id: 'm2' })],
        ])

        const polling = yield* Effect.all(
          handlers.map((each) => each.poll(urls[each.queue.queueName])),
          { concurrency: 'unbounded', discard: true },
        ).pipe(
          Effect.provide([layerSqsDeliveringOnce(bodies), Layer.succeed(Database, { builds })]),
          Effect.forkChild,
        )
        yield* Deferred.await(handled)
        yield* Fiber.interrupt(polling)

        assert.strictEqual(yield* Ref.get(builds), 2)
        assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['ping m1', 'pong m2'])
      }),
  )

  it.effect("logs its poll's failures under its queue's name", () => {
    const { logs, layer: logger } = recordLogs('queue')
    return Effect.gen(function* () {
      const receives = yield* Ref.make(0)
      const receivedAgain = yield* Deferred.make<void>()
      const sqs = Layer.mock(SQSService, {
        getQueueAttributes: () => Effect.succeed({ Attributes: {}, $metadata: {} }),
        receiveMessage: () =>
          Ref.updateAndGet(receives, (count) => Num.increment(count)).pipe(
            Effect.flatMap((count) =>
              count === 1
                ? Effect.fail(new Cause.TimeoutError('receive refused'))
                : Deferred.succeed(receivedAgain, undefined).pipe(Effect.andThen(Effect.never)),
            ),
          ),
      })

      const polls = Queues.make(PingedQueue)
        .handle(PingedQueue, () => Effect.void)
        .map((each) => each.poll(urls.pinged))

      const polling = yield* Effect.all(polls, { discard: true }).pipe(
        Effect.provide(sqs),
        Effect.forkChild,
      )
      yield* TestClock.adjust('5 seconds')
      yield* Deferred.await(receivedAgain)
      yield* Fiber.interrupt(polling)

      assert.deepStrictEqual(Arr.map(logs, Arr.take(3)), [['Warn', 'Receiving again', 'pinged']])
    }).pipe(Effect.provide(logger))
  })

  it("fails only with its services' errors and requires their leaves", () => {
    const polls = TestQueues.handle(PingedQueue, () => Effect.void)
      .handle(
        PongedQueue,
        Effect.fnUntraced(function* () {
          yield* Replies
        }),
      )
      .provide(RepliesLayer)
      .map((each) => each.poll(urls[each.queue.queueName]))
    const poll = Effect.all(polls, { discard: true })
    const typed: Effect.Effect<void, DatabaseError, Database | SQSService> = poll
    // @effect-diagnostics missingEffectError:off
    // @ts-expect-error the poll's error is `DatabaseError` alone: SQS's are defects
    const unsettled: Effect.Effect<void, never, Database | SQSService> = poll
    // @effect-diagnostics missingEffectError:on
    void [typed, unsettled]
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
      assert.instanceOf(error, Config.ConfigError)
    }),
  )
})

describe('QueueHandlers.map', () => {
  it('gives each queue with its handler, in the list, typed by its own class', () => {
    const names: ReadonlyArray<'pinged' | 'ponged'> = IdleHandlers.map(
      (handled) => handled.queue.queueName,
    )

    assert.deepStrictEqual(names, ['pinged', 'ponged'])
  })
})

describe('QueueHandlers.fromConfig', () => {
  it.effect('reads the queue its variable names with its handler, and fails on another name', () =>
    Effect.gen(function* () {
      const config = IdleHandlers.fromConfig('WORKER_QUEUE')
      const read = (name: string) =>
        config.parse(ConfigProvider.fromUnknown({ WORKER_QUEUE: name }))

      const handled = yield* read('ponged')
      const error = yield* read('other').pipe(Effect.flip)

      assert.strictEqual(handled.queue, PongedQueue)
      assert.instanceOf(error, Config.ConfigError)
    }),
  )
})

describe('HandledQueue.buildConsume', () => {
  it.effect(
    "runs each batch in its run's own scope and log annotations, over the services' build",
    () => {
      const { logs, layer: logger } = recordLogs('run')
      return Effect.gen(function* () {
        const seen = yield* Ref.make<ReadonlyArray<Scope.Scope>>([])
        const runs = [yield* Scope.make(), yield* Scope.make()]
        const handlers = Queues.make(PingedQueue).handle(
          PingedQueue,
          Effect.fnUntraced(function* () {
            const { label } = yield* Replies
            const scope = yield* Effect.scope
            yield* Ref.update(seen, Arr.append(scope))
            yield* Effect.logInfo(label)
          }),
        )
        // The build's own scope and annotation, as a Lambda's init has, which each run's replaces.
        const context = yield* Effect.context<Replies | Scope.Scope>().pipe(
          Effect.provideService(Replies, { label: 'reply' }),
          Effect.provideService(Scope.Scope, yield* Scope.make()),
        )

        yield* Effect.forEach(
          handlers.map((handled) => handled.buildConsume(context)),
          (consume) =>
            Effect.forEach(
              runs,
              (scope, run) =>
                consume({
                  Records: [{ messageId: 'a', body: JSON.stringify({ _tag: 'Pinged', id: 'm1' }) }],
                }).pipe(
                  Effect.provideService(Scope.Scope, scope),
                  Effect.annotateLogs({ run: String(run) }),
                ),
              { discard: true },
            ),
          { discard: true },
        ).pipe(Effect.annotateLogs({ run: 'build' }))

        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(seen), (scope, run) => scope === runs[run]),
          [true, true],
        )
        assert.deepStrictEqual(logs, [
          ['Info', 'reply', '0'],
          ['Info', 'reply', '1'],
        ])
      }).pipe(Effect.provide(logger))
    },
  )
})
