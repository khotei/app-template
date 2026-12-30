import { SQSService } from '@effect-aws/client-sqs'

import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  Cause,
  Config,
  ConfigProvider,
  Context,
  Effect,
  Fiber,
  Layer,
  Number as Num,
  Queue as EffectQueue,
  Ref,
  Schema,
  Scope,
  Struct,
} from 'effect'
import { Spy } from 'effect/testing'

import { issuePathsOf, ranWith, recordLogs } from '@app-template/packages/testing'

import { HandledQueue, Queues } from '#aws/queue/queues'
import {
  buildPingedBody,
  PingedQueue,
  PongedQueue,
  urls,
} from '#testing/aws/queue/queue.test-fixture'

const TestQueues = Queues.make(PingedQueue, PongedQueue)

/** A service the handlers read, as a module's services. */
class Replies extends Context.Service<Replies, { readonly label: string }>()(
  '@app-template/application/core/packages/aws/queue/__tests__/Replies',
) {}

/** A leaf `Replies` reaches, which the host provides, as the database's client. */
class Database extends Context.Service<Database, { readonly builds: Ref.Ref<number> }>()(
  '@app-template/application/core/packages/aws/queue/__tests__/Database',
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

describe('HandledQueue.poll', () => {
  it.effect(
    'polls its queue at the URL given, each batch by its handler, over one build of its services',
    () =>
      Effect.gen(function* () {
        const builds = yield* Ref.make(0)
        const asked = Spy.effect((_url: string | undefined) => Effect.void)
        const seen = yield* EffectQueue.unbounded<string>()
        const batches = yield* EffectQueue.unbounded<string>()
        const sqs = Layer.mock(SQSService, {
          deleteMessageBatch: () => Effect.succeed({ $metadata: {}, Failed: [], Successful: [] }),
          getQueueAttributes: () =>
            Effect.succeed({ $metadata: {}, Attributes: { VisibilityTimeout: '30' } }),
          receiveMessage: ({ QueueUrl }) =>
            asked(QueueUrl).pipe(
              Effect.andThen(EffectQueue.take(batches)),
              Effect.map((id) => ({
                $metadata: {},
                Messages: [{ Body: buildPingedBody(id), MessageId: id }],
              })),
            ),
        })
        const handled = new HandledQueue(
          PingedQueue,
          Effect.fnUntraced(function* ({ messageId }) {
            const { label } = yield* Replies
            yield* EffectQueue.offer(seen, `${label} ping ${messageId}`)
          }),
          RepliesTest,
        )

        const polling = yield* handled
          .poll(urls.pinged)
          .pipe(Effect.provide([sqs, Layer.succeed(Database, { builds })]), Effect.forkChild)
        yield* EffectQueue.offer(batches, 'm1')
        const first = yield* EffectQueue.take(seen)
        yield* EffectQueue.offer(batches, 'm2')
        const second = yield* EffectQueue.take(seen)
        yield* Fiber.interrupt(polling)

        assert.deepStrictEqual([first, second], ['build 1 ping m1', 'build 1 ping m2'])
        assert.strictEqual(yield* Ref.get(builds), 1)
        assert.deepStrictEqual(Arr.dedupe(yield* ranWith(asked)), [urls.pinged])
      }),
  )

  it.effect("logs its poll's failures under its queue's name", () => {
    const { logs, layer: logger } = recordLogs('queue')
    return Effect.gen(function* () {
      const sqs = Layer.mock(SQSService, {
        getQueueAttributes: () =>
          Effect.succeed({ $metadata: {}, Attributes: { VisibilityTimeout: '30' } }),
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
        [{ annotations: { queue: 'pinged' }, level: 'Warn', message: 'queue receive failed' }],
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
        const seen = Spy.effect((_scope: Scope.Scope) => Effect.void)
        const runs = [yield* Scope.make(), yield* Scope.make()]
        const handlers = Queues.make(PingedQueue).handle(
          PingedQueue,
          Effect.fnUntraced(function* () {
            const { label } = yield* Replies
            const scope = yield* Effect.scope
            yield* seen(scope)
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
                  Records: [{ body: buildPingedBody('m1'), messageId: 'a' }],
                }).pipe(
                  Effect.provideService(Scope.Scope, scope),
                  Effect.annotateLogs({ run: String(run) }),
                ),
              { concurrency: 1, discard: true },
            ),
          { concurrency: 1, discard: true },
        ).pipe(Effect.annotateLogs({ run: 'build' }))

        assert.deepStrictEqual(
          Arr.map(yield* ranWith(seen), (scope, run) => scope === runs[run]),
          [true, true],
        )
        assert.deepStrictEqual(logs, [
          { annotations: { run: '0' }, level: 'Info', message: 'reply' },
          { annotations: { run: '1' }, level: 'Info', message: 'reply' },
        ])
      }).pipe(Effect.provide(logger))
    },
  )
})
