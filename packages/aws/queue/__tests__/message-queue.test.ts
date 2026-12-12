import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Cause,
  ConfigProvider,
  Context,
  Deferred,
  Duration,
  Effect,
  Fiber,
  Layer,
  Order,
  pipe,
  Ref,
  Schema,
  Scope,
} from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { MessageQueue } from '#aws/queue/message-queue'
import { QueueError } from '#aws/queue/queue-error'
import { layerMessageQueueTest, readListener } from '#testing/aws/queue/queue.test-fake'

class Replies extends Context.Service<Replies, { readonly label: string }>()(
  '@app-template/packages/aws/queue/Replies',
) {}

class Titles extends Context.Service<Titles, { readonly label: string }>()(
  '@app-template/packages/aws/queue/Titles',
) {}

const delivery = { visibilityTimeout: Duration.seconds(30), maxReceiveCount: 3 }

class Pinged extends Schema.TaggedClass<Pinged>()('Pinged', {
  chatId: Schema.String,
  messageId: Schema.String,
}) {}

class Ponged extends Schema.TaggedClass<Ponged>()('Ponged', { ping: Schema.String }) {}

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

const pinged = new Pinged({ chatId: 'c1', messageId: 'm1' })

/** Sends `pinged` through `PingedQueue`'s service in context. */
const sendPinged = Effect.gen(function* () {
  const pings = yield* PingedQueue
  return yield* pings.send(pinged)
})

const buildRecord = (messageId: string, body: string) => ({ messageId, body })

/** The body of a `Pinged` of `messageId`. */
const buildPinged = (messageId: string) =>
  JSON.stringify({ _tag: 'Pinged', chatId: 'c1', messageId })

type Sent = ReadonlyArray<readonly [string | undefined, string | undefined]>

/** SQS recording the URL and the body of each message sent in `sent`. */
const layerSqsSends = (sent: Ref.Ref<Sent>) =>
  Layer.mock(SQSService, {
    sendMessage: ({ QueueUrl, MessageBody }) =>
      Ref.update(sent, Arr.append([QueueUrl, MessageBody] as const)).pipe(
        Effect.as({ $metadata: {} }),
      ),
  })

const urls = { pinged: 'http://sqs.test/0/pinged', ponged: 'http://sqs.test/0/ponged' }

describe('MessageQueue.Class service', () => {
  it.effect("sends each message, encoded by its schema, to its queue's URL", () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<Sent>([])

      yield* Effect.gen(function* () {
        const pings = yield* PingedQueue
        const pongs = yield* PongedQueue
        yield* pings.send(pinged)
        yield* pongs.send(new Ponged({ ping: 'p1' }))
      }).pipe(
        Effect.provide(
          MessageQueue.layerSendFromUrls([PingedQueue, PongedQueue], urls).pipe(
            Layer.provide(layerSqsSends(sent)),
          ),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [
        [urls.pinged, '{"_tag":"Pinged","chatId":"c1","messageId":"m1"}'],
        [urls.ponged, '{"_tag":"Ponged","ping":"p1"}'],
      ])
    }),
  )

  it.effect(
    "fails a send SQS refuses with a QueueError of its cause, logged under the message's ids",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'chatId', 'messageId')
      return Effect.gen(function* () {
        const refusal = new Cause.TimeoutError('SQS is unavailable')
        const sqs = Layer.mock(SQSService, { sendMessage: () => Effect.fail(refusal) })

        const error = yield* sendPinged.pipe(
          Effect.provide(
            MessageQueue.layerSendFromUrls([PingedQueue], urls).pipe(Layer.provide(sqs)),
          ),
          Effect.flip,
        )

        assert.instanceOf(error, QueueError)
        assert.strictEqual(error.cause, refusal)
        assert.deepStrictEqual(
          Arr.map(logs, ([level, message, queue, chatId, messageId, logged]) => [
            level,
            message,
            queue,
            chatId,
            messageId,
            logged === error,
          ]),
          [['Error', 'message not queued', 'pinged', 'c1', 'm1', true]],
        )
      }).pipe(Effect.provide(logger))
    },
  )

  it('refuses at compile time a send with no service of its queue, and a message of another', () => {
    const senders = layerMessageQueueTest([PongedQueue], () => Effect.void)
    // Off around the case alone: `@ts-expect-error` takes tsc's error, never the plugin's.
    // @effect-diagnostics missingEffectContext:off
    // @ts-expect-error the senders are `ponged`'s alone: nothing would carry `Pinged`
    const unsent: Effect.Effect<void, QueueError> = sendPinged.pipe(Effect.provide(senders))
    // @effect-diagnostics missingEffectContext:on
    void Effect.gen(function* () {
      const pongs = yield* PongedQueue
      // @ts-expect-error a message of another queue
      yield* pongs.send(pinged)
    })
    void unsent
  })
})

describe('MessageQueue.layerSendFromUrls', () => {
  it.effect('fails with a QueueError, sending nothing, for a queue it holds no URL for', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<Sent>([])

      const error = yield* Effect.gen(function* () {
        const pongs = yield* PongedQueue
        return yield* pongs.send(new Ponged({ ping: 'p1' }))
      }).pipe(
        Effect.provide(
          MessageQueue.layerSendFromUrls([PongedQueue], { pinged: urls.pinged }).pipe(
            Layer.provide(layerSqsSends(sent)),
          ),
        ),
        Effect.flip,
      )

      assert.instanceOf(error, QueueError)
      assert.deepStrictEqual(yield* Ref.get(sent), [])
    }),
  )
})

/** `PingedQueue`'s listener running `handle`, the services it reads left open. */
const layerPingedListenerTest = <R>(
  handle: (message: Pinged) => Effect.Effect<unknown, never, R>,
) => PingedQueue.listen(handle)

describe('MessageQueue.Class listen', () => {
  it.effect('reports a record whose handler dies, and acknowledges the others', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])

      const response = yield* Effect.gen(function* () {
        const consume = yield* readListener(PingedQueue)
        return yield* consume({
          Records: [buildRecord('a', buildPinged('ok')), buildRecord('b', buildPinged('boom'))],
        })
      }).pipe(
        Effect.provide(
          layerPingedListenerTest(({ messageId }) =>
            Ref.update(seen, Arr.append(messageId)).pipe(
              Effect.andThen(messageId === 'boom' ? Effect.die('boom') : Effect.void),
            ),
          ),
        ),
      )

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'b' }] })
      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['boom', 'ok'])
    }),
  )

  it.effect("logs a handler's defect under the record's queue and id", () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const consume = yield* readListener(PingedQueue)

      const response = yield* consume({
        Records: [buildRecord('a', buildPinged('boom')), buildRecord('b', buildPinged('ok'))],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
      assert.deepStrictEqual(logs, [['Error', 'queue message failed', 'pinged', 'a']])
    }).pipe(
      Effect.provide([
        layerPingedListenerTest(({ messageId }) =>
          messageId === 'boom' ? Effect.die('boom') : Effect.void,
        ),
        logger,
      ]),
    )
  })

  it.effect('reports a body that does not decode, unrun, and logs its decode error', () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const consume = yield* readListener(PingedQueue)

      const response = yield* consume({
        Records: [buildRecord('a', '{"_tag":"Pinged","chatId":1}')],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
      assert.deepStrictEqual(
        Arr.map(logs, ([level, message, queue, queueMessageId, error]) => [
          level,
          message,
          queue,
          queueMessageId,
          Schema.isSchemaError(error),
        ]),
        [['Error', 'queue message does not decode', 'pinged', 'a', true]],
      )
    }).pipe(Effect.provide([layerPingedListenerTest(() => Effect.die('handler ran')), logger]))
  })

  it.effect("runs each batch in its run's own scope and log annotations, over its services", () => {
    const { logs, layer: logger } = recordLogs('run')
    return Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<Scope.Scope>>([])
      const runs = [yield* Scope.make(), yield* Scope.make()]
      const listener = layerPingedListenerTest(
        Effect.fnUntraced(function* () {
          const { label } = yield* Replies
          const scope = yield* Effect.scope
          yield* Ref.update(seen, Arr.append(scope))
          yield* Effect.logInfo(label)
        }),
      )

      yield* Effect.gen(function* () {
        const consume = yield* readListener(PingedQueue)
        yield* Effect.forEach(
          runs,
          (scope, run) =>
            consume({ Records: [buildRecord('a', buildPinged('m1'))] }).pipe(
              Effect.provideService(Scope.Scope, scope),
              Effect.annotateLogs({ run: String(run) }),
            ),
          { discard: true },
        )
      }).pipe(
        Effect.provide(listener),
        Effect.provideService(Replies, { label: 'reply' }),
        // The build's own annotation, as a Lambda's init has, which each run's must replace.
        Effect.annotateLogs({ run: 'build' }),
      )

      assert.deepStrictEqual(
        Arr.map(yield* Ref.get(seen), (scope, run) => scope === runs[run]),
        [true, true],
      )
      assert.deepStrictEqual(logs, [
        ['Info', 'reply', '0'],
        ['Info', 'reply', '1'],
      ])
    }).pipe(Effect.provide(logger))
  })

  it('refuses at compile time a handler that fails, or of another message', () => {
    // Off around the case alone: `@ts-expect-error` takes tsc's error, never the plugin's.
    // @effect-diagnostics missingEffectError:off
    // @ts-expect-error a handler that fails: it settles every error or dies
    void PingedQueue.listen(() => Effect.fail('boom'))
    // @effect-diagnostics missingEffectError:on
    // @ts-expect-error a handler of another message
    void PongedQueue.listen((message: Pinged) => Effect.succeed(message))
  })
})

describe('MessageQueue.poll', () => {
  it.effect("polls each queue at its URL over one build of its listeners' services", () =>
    Effect.gen(function* () {
      const builds = yield* Ref.make(0)
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const handled = yield* Deferred.make<void>()
      const record = Effect.fnUntraced(function* (value: string) {
        const { label } = yield* Replies
        const all = yield* Ref.updateAndGet(seen, Arr.append(`${label} ${value}`))
        if (all.length === 2) yield* Deferred.succeed(handled, undefined)
      })
      const RepliesBuilt = Layer.effect(
        Replies,
        Ref.updateAndGet(builds, (n) => n + 1).pipe(Effect.map((n) => ({ label: `build ${n}` }))),
      )
      // Two listeners over one services' Layer, as a module's listeners share a pool.
      const listeners = Layer.mergeAll(
        PingedQueue.listen(({ messageId }) => record(messageId)),
        PongedQueue.listen(({ ping }) => record(ping)),
      ).pipe(Layer.provide(RepliesBuilt))
      // Each queue's URL hands out its one message once, then nothing.
      const bodies = new Map([
        [urls.pinged, buildPinged('m1')],
        [urls.ponged, JSON.stringify({ _tag: 'Ponged', ping: 'p1' })],
      ])
      const sqs = Layer.mock(SQSService, {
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

      const polling = yield* MessageQueue.poll([PingedQueue, PongedQueue], urls).pipe(
        Effect.provide([listeners, sqs]),
        Effect.forkChild,
      )
      yield* Deferred.await(handled)
      yield* Fiber.interrupt(polling)

      assert.strictEqual(yield* Ref.get(builds), 1)
      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), [
        'build 1 m1',
        'build 1 p1',
      ])
    }),
  )

  it('refuses at compile time a queue with no listener, and two queues of one name', () => {
    const poll = MessageQueue.poll([PingedQueue, PongedQueue], urls)
    const pings = PingedQueue.listen(() => Effect.void)
    const pongs = PongedQueue.listen(() => Effect.void)

    const every: Effect.Effect<void, unknown, SQSService> = poll.pipe(
      Effect.provide(Layer.mergeAll(pings, pongs)),
    )
    // Off around the case alone: `@ts-expect-error` takes tsc's error, never the plugin's.
    // @effect-diagnostics missingEffectContext:off
    // @ts-expect-error `ponged` has no listener: nothing would read its queue
    const lacking: Effect.Effect<void, unknown, SQSService> = poll.pipe(Effect.provide(pings))
    // @effect-diagnostics missingEffectContext:on
    // @ts-expect-error two queues of one name: two listeners would share one key
    void MessageQueue.poll([PingedQueue, RepingedQueue], urls)
    void [every, lacking]
  })
})

describe('MessageQueue.subscribe', () => {
  it("leaves a queue's listener required when its listeners lack it", () => {
    const pongs = PongedQueue.listen(
      Effect.fnUntraced(function* () {
        yield* Titles
      }),
    )
    const titles = Layer.succeed(Titles, { label: 'title' })

    void MessageQueue.subscribe(PongedQueue, pongs.pipe(Layer.provide(titles)))
    const lacking = MessageQueue.subscribe(PingedQueue, pongs.pipe(Layer.provide(titles)))
    type Lacking = Effect.Services<typeof lacking>
    // @ts-expect-error `pinged`'s listener is still required: its Lambda would have no consumer
    const satisfied: [Lacking] extends [Effect.Services<typeof pongs>] ? true : never = true
    void satisfied
  })
})

describe('MessageQueue.fromConfig', () => {
  it.effect('reads the queue its variable names, and fails on a name of no queue', () =>
    Effect.gen(function* () {
      const config = MessageQueue.fromConfig([PingedQueue, PongedQueue], 'WORKER_QUEUE')
      const read = (name: string) =>
        config.parse(ConfigProvider.fromUnknown({ WORKER_QUEUE: name }))

      const queue = yield* read('ponged')
      const error = yield* read('other').pipe(Effect.flip)

      assert.strictEqual(queue, PongedQueue)
      assert.strictEqual(error._tag, 'ConfigError')
    }),
  )
})
