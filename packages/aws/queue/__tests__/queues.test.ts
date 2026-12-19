import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Cause,
  Config,
  ConfigProvider,
  Context,
  Deferred,
  Duration,
  Effect,
  Fiber,
  Layer,
  Number as Num,
  Ref,
  Schema,
  Scope,
  Struct,
} from 'effect'

import { issuePathsOf, recordLogs } from '@app-template/packages/testing'

import { MessageQueue } from '#aws/queue/message-queue'
import { HandledQueue, Queues } from '#aws/queue/queues'
import { layerSqsDeliveringOnceTest } from '#testing/aws/queue/queue.test-fake'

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

const TestQueues = Queues.make(PingedQueue, PongedQueue)

const urls = { pinged: 'http://sqs.test/0/pinged', ponged: 'http://sqs.test/0/ponged' }

/** A service the handlers read, as a module's services. */
class Replies extends Context.Service<Replies, { readonly label: string }>()(
  '@app-template/packages/aws/queue/__tests__/Replies',
) {}

/** A leaf `Replies` reaches, which the host provides, as the database's client. */
class Database extends Context.Service<Database, { readonly builds: Ref.Ref<number> }>()(
  '@app-template/packages/aws/queue/__tests__/Database',
) {}

/** `Replies` over `Database`, counting its builds. */
const RepliesTest = Layer.effect(
  Replies,
  Effect.gen(function* () {
    const { builds } = yield* Database
    const n = yield* Ref.updateAndGet(builds, (count) => Num.increment(count))
    return { label: `build ${n}` }
  }),
)

/** Both test queues with a handler that does nothing, over no service. */
const IdleHandlers = TestQueues.handle(PingedQueue, () => Effect.void).handle(
  PongedQueue,
  () => Effect.void,
)

describe('Queues.map', () => {
  it("gives one value per queue, in the list's order", () => {
    assert.deepStrictEqual(
      TestQueues.map((queue) => queue.queueName),
      ['pinged', 'ponged'],
    )
  })
})

describe('HandledQueue.poll', () => {
  it.effect('polls its queue at the URL given, by its handler, over a build of its services', () =>
    Effect.gen(function* () {
      const builds = yield* Ref.make(0)
      const seen = yield* Deferred.make<string>()
      const handled = new HandledQueue(
        PingedQueue,
        Effect.fnUntraced(function* ({ id }) {
          const { label } = yield* Replies
          yield* Deferred.succeed(seen, `${label} ping ${id}`)
        }),
        RepliesTest,
      )
      const bodies = new Map([[urls.pinged, JSON.stringify({ _tag: 'Pinged', id: 'm1' })]])

      const polling = yield* handled
        .poll(urls.pinged)
        .pipe(
          Effect.provide([layerSqsDeliveringOnceTest(bodies), Layer.succeed(Database, { builds })]),
          Effect.forkChild,
        )
      const seenLabel = yield* Deferred.await(seen)
      yield* Fiber.interrupt(polling)

      assert.strictEqual(seenLabel, 'build 1 ping m1')
      assert.strictEqual(yield* Ref.get(builds), 1)
    }),
  )

  it.effect("logs its poll's failures under its queue's name", () => {
    const { logs, layer: logger } = recordLogs('queue')
    return Effect.gen(function* () {
      const sqs = Layer.mock(SQSService, {
        getQueueAttributes: () =>
          Effect.succeed({ Attributes: { VisibilityTimeout: '30' }, $metadata: {} }),
        receiveMessage: () => Effect.fail(new Cause.TimeoutError('receive refused')),
      })
      const handled = new HandledQueue(PingedQueue, () => Effect.void, Layer.empty)

      const polling = yield* handled.poll(urls.pinged).pipe(Effect.provide(sqs), Effect.forkChild)
      yield* Effect.yieldNow.pipe(
        Effect.andThen(Effect.sync(() => logs.length)),
        Effect.repeat({ until: (count) => count > 0 }),
      )
      yield* Fiber.interrupt(polling)

      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations'])),
        [{ level: 'Warn', message: 'Receiving again', annotations: { queue: 'pinged' } }],
      )
    }).pipe(Effect.provide(logger))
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
      assert.deepStrictEqual(issuePathsOf(error.cause), [['ponged']])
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
      assert.deepStrictEqual(issuePathsOf(error.cause), [['WORKER_QUEUE']])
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
            yield* Ref.update(seen, (all) => Arr.append(all, scope))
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
          { level: 'Info', message: 'reply', annotations: { run: '0' } },
          { level: 'Info', message: 'reply', annotations: { run: '1' } },
        ])
      }).pipe(Effect.provide(logger))
    },
  )
})
