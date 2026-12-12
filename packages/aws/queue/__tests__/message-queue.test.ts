import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Context,
  Deferred,
  Duration,
  Effect,
  Fiber,
  Layer,
  Number as Num,
  Order,
  pipe,
  Ref,
  Schema,
  Scope,
} from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { MessageQueue, type QueueHandlers } from '#aws/queue/message-queue'
import { Queue } from '#aws/queue/queue'
import { QueueError } from '#aws/queue/queue-error'
import { QueueMessage } from '#aws/queue/queue-message'

class Replies extends Context.Service<Replies, { readonly label: string }>()(
  '@app-template/packages/aws/queue/Replies',
) {}

class Titles extends Context.Service<Titles, { readonly label: string }>()(
  '@app-template/packages/aws/queue/Titles',
) {}

const delivery = { visibilityTimeout: Duration.seconds(30), maxReceiveCount: 3 }

class Pinged extends QueueMessage<Pinged>()(
  'Pinged',
  { chatId: Schema.String, messageId: Schema.String },
  { name: 'pinged', ...delivery },
) {}

class Ponged extends QueueMessage<Ponged>()(
  'Ponged',
  { ping: Schema.String },
  { name: 'ponged', ...delivery },
) {}

class Punged extends QueueMessage<Punged>()(
  'Punged',
  { ping: Schema.String },
  { name: 'punged', ...delivery },
) {}

/** A second message on `Pinged`'s queue. */
class Repinged extends QueueMessage<Repinged>()(
  'Repinged',
  { ping: Schema.String },
  { name: 'pinged', ...delivery },
) {}

/** A group of two messages, each on its own queue. */
const PingGroup = MessageQueue.group('ping', [Pinged, Ponged])

/** A group of one message, beside `PingGroup`. */
const PungGroup = MessageQueue.group('pung', [Punged])

const PingQueue = MessageQueue.of(PingGroup)

/** `PingQueue` over a `Queue` that puts each body through `send`. */
const layerPingQueueTest = (send: Context.Service.Shape<typeof Queue>['send']) =>
  PingQueue.layer.pipe(Layer.provide(Layer.succeed(Queue, { send })))

const pinged = new Pinged({ chatId: 'c1', messageId: 'm1' })

const buildRecord = (messageId: string, body: string) => ({ messageId, body })

/** The body of a `Pinged` of `messageId`. */
const buildPinged = (messageId: string) =>
  JSON.stringify({ _tag: 'Pinged', chatId: 'c1', messageId })

/** No services of the handlers' own: those they read stay open, for the case to provide. */
const noServices = { services: Layer.empty }

/** `PingGroup`'s handlers: `Pinged` by `handle`, `Ponged` by nothing. */
const layerPingHandlersTest = <R>(handle: (message: Pinged) => Effect.Effect<unknown, never, R>) =>
  MessageQueue.handlers(
    PingGroup,
    (handlers) => handlers.handle(Pinged, handle).handle(Ponged, () => Effect.void),
    noServices,
  )

describe('MessageQueue.of', () => {
  it.effect("sends each message, encoded by its class, to its class's queue by its name", () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<ReadonlyArray<readonly [string, string]>>([])

      yield* Effect.gen(function* () {
        const queue = yield* PingQueue
        yield* queue.send(pinged)
        yield* queue.send(new Ponged({ ping: 'p1' }))
      }).pipe(
        Effect.provide(
          layerPingQueueTest((queue, body) => Ref.update(sent, Arr.append([queue, body] as const))),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [
        ['pinged', '{"_tag":"Pinged","chatId":"c1","messageId":"m1"}'],
        ['ponged', '{"_tag":"Ponged","ping":"p1"}'],
      ])
    }),
  )

  it.effect(
    "fails a send its queue refuses with the queue's QueueError, logged under the message's ids",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'chatId', 'messageId')
      return Effect.gen(function* () {
        const refusal = new QueueError({ cause: 'refused' })

        const error = yield* Effect.gen(function* () {
          const queue = yield* PingQueue
          return yield* queue.send(pinged)
        }).pipe(Effect.provide(layerPingQueueTest(() => Effect.fail(refusal))), Effect.flip)

        assert.strictEqual(error, refusal)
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

  it('refuses at compile time a message of another group and two messages on one queue', () => {
    void Effect.gen(function* () {
      const queue = yield* PingQueue
      // @ts-expect-error a message the group lacks has no queue to go to
      yield* queue.send(new Punged({ ping: 'p1' }))
    })
    // @ts-expect-error two messages on one queue: a consumer would decode one by the other
    void MessageQueue.group('repinged', [Pinged, Repinged])
  })
})

describe('MessageQueue.contract', () => {
  it("lists every group's messages, flat, in order", () => {
    assert.deepStrictEqual(
      [...MessageQueue.contract([PingGroup, PungGroup])],
      [Pinged, Ponged, Punged],
    )
  })

  it('refuses at compile time two groups on one queue and two groups of one id', () => {
    // @ts-expect-error two groups on one queue: two consumers would read it
    void MessageQueue.contract([PingGroup, MessageQueue.group('repinged', [Repinged])])
    // @ts-expect-error two groups of one id: their handlers would share one service
    void MessageQueue.contract([PingGroup, MessageQueue.group('ping', [Punged])])
  })

  it('names its queues, as literals', () => {
    const { names } = MessageQueue.contract([PingGroup, PungGroup])

    assert.deepStrictEqual(names, ['pinged', 'ponged', 'punged'])
    const every: ReadonlyArray<'pinged' | 'ponged' | 'punged'> = names
    // @ts-expect-error `ponged` and `punged` are queues of the contract too
    const pingedOnly: ReadonlyArray<'pinged'> = names
    void [every, pingedOnly]
  })
})

describe('MessageQueue.byQueue', () => {
  it("builds a value per message, by its queue's name", () => {
    assert.deepStrictEqual(
      MessageQueue.byQueue(MessageQueue.contract([PingGroup, PungGroup]), (message) => message),
      { pinged: Pinged, ponged: Ponged, punged: Punged },
    )
  })

  it('refuses at compile time a name of no message it lists', () => {
    const byQueue = MessageQueue.byQueue(PingGroup.messages, ({ queue }) => queue.visibilityTimeout)

    void byQueue.pinged
    // @ts-expect-error `punged` is not a queue of the messages it lists
    void byQueue.punged
  })
})

describe('MessageQueue.handlers', () => {
  it.effect('reports a record whose handler dies, and acknowledges the others', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])

      const response = yield* Effect.gen(function* () {
        const consumers = yield* MessageQueue.consumers(PingGroup)
        const consumer = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)
        return yield* consumer({
          Records: [buildRecord('a', buildPinged('ok')), buildRecord('b', buildPinged('boom'))],
        })
      }).pipe(
        Effect.provide(
          layerPingHandlersTest(({ messageId }) =>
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

  it.effect(
    "reports a record whose handler dies, and logs the defect under the record's queue",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
      return Effect.gen(function* () {
        const consumers = yield* MessageQueue.consumers(PingGroup)
        const consumer = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)

        const response = yield* consumer({
          Records: [buildRecord('a', buildPinged('boom')), buildRecord('b', buildPinged('ok'))],
        })

        assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
        assert.deepStrictEqual(logs, [['Error', 'queue message failed', 'pinged', 'a']])
      }).pipe(
        Effect.provide([
          layerPingHandlersTest(({ messageId }) =>
            messageId === 'boom' ? Effect.die('boom') : Effect.void,
          ),
          logger,
        ]),
      )
    },
  )

  it.effect(
    "keys each queue's consumer by its name, each over the services its handler reads",
    () =>
      Effect.gen(function* () {
        const seen = yield* Ref.make<ReadonlyArray<string>>([])
        const handlers = MessageQueue.handlers(
          PingGroup,
          (group) =>
            group
              .handle(
                Pinged,
                Effect.fnUntraced(function* ({ messageId }: Pinged) {
                  const { label } = yield* Replies
                  yield* Ref.update(seen, Arr.append(`${label} ${messageId}`))
                }),
              )
              .handle(
                Ponged,
                Effect.fnUntraced(function* ({ ping }: Ponged) {
                  const { label } = yield* Titles
                  yield* Ref.update(seen, Arr.append(`${label} ${ping}`))
                }),
              ),
          {
            services: Layer.mergeAll(
              Layer.succeed(Replies, { label: 'reply' }),
              Layer.succeed(Titles, { label: 'title' }),
            ),
          },
        )

        const consumers = yield* Effect.gen(function* () {
          const consumers = yield* MessageQueue.consumers(PingGroup)
          const pings = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)
          const pongs = yield* pipe(consumers.get('ponged'), Effect.fromNullishOr)
          yield* pings({ Records: [buildRecord('a', buildPinged('p1'))] })
          yield* pongs({
            Records: [buildRecord('b', JSON.stringify({ _tag: 'Ponged', ping: 'p2' }))],
          })
          return consumers
        }).pipe(Effect.provide(handlers))

        assert.deepStrictEqual(Arr.sort([...consumers.keys()], Order.String), ['pinged', 'ponged'])
        assert.deepStrictEqual(yield* Ref.get(seen), ['reply p1', 'title p2'])
      }),
  )

  it.effect("runs each batch in its run's own scope and log annotations, over its services", () => {
    const { logs, layer: logger } = recordLogs('run')
    return Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<Scope.Scope>>([])
      const runs = [yield* Scope.make(), yield* Scope.make()]
      const handlers = layerPingHandlersTest(
        Effect.fnUntraced(function* () {
          const { label } = yield* Replies
          const scope = yield* Effect.scope
          yield* Ref.update(seen, Arr.append(scope))
          yield* Effect.logInfo(label)
        }),
      )

      yield* Effect.gen(function* () {
        const consumers = yield* MessageQueue.consumers(PingGroup)
        const consumer = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)
        yield* Effect.forEach(
          runs,
          (scope, run) =>
            consumer({ Records: [buildRecord('a', buildPinged('m1'))] }).pipe(
              Effect.provideService(Scope.Scope, scope),
              Effect.annotateLogs({ run: String(run) }),
            ),
          { discard: true },
        )
      }).pipe(
        Effect.provide(handlers),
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

  it('refuses at compile time handlers that are not one per message of the group', () => {
    const onlyPinged = (handlers: QueueHandlers<typeof PingGroup.messages>) =>
      handlers.handle(Pinged, () => Effect.void)
    // @ts-expect-error a message of the group with no handler: nothing would read its queue
    MessageQueue.handlers(PingGroup, onlyPinged, noServices)
    MessageQueue.handlers(
      PingGroup,
      (handlers) =>
        handlers
          .handle(Pinged, () => Effect.void)
          .handle(Ponged, () => Effect.void)
          // @ts-expect-error the same message twice
          .handle(Pinged, () => Effect.void),
      noServices,
    )
    MessageQueue.handlers(
      PingGroup,
      (handlers) =>
        handlers
          .handle(Pinged, () => Effect.void)
          .handle(Ponged, () => Effect.void)
          // @ts-expect-error a message of another group
          .handle(Punged, () => Effect.void),
      noServices,
    )
    MessageQueue.handlers(
      PungGroup,
      // @ts-expect-error a handler of another message
      (handlers) => handlers.handle(Punged, (message: Pinged) => Effect.succeed(message)),
      noServices,
    )
    // Off around the case alone: `@ts-expect-error` takes tsc's error, never the plugin's.
    // @effect-diagnostics missingEffectError:off
    MessageQueue.handlers(
      PungGroup,
      // @ts-expect-error a handler that fails: it settles every error or dies
      (handlers) => handlers.handle(Punged, () => Effect.fail('boom')),
      noServices,
    )
    const failing = [{ message: Punged, handle: () => Effect.fail('boom') }]
    const handBuiltFailing = (handlers: QueueHandlers<typeof PungGroup.messages>) => ({
      handle: handlers.handle,
      handlers: failing,
    })
    // @ts-expect-error a hand-built handler that fails, past `handlers.handle`
    MessageQueue.handlers(PungGroup, handBuiltFailing, noServices)
    // @effect-diagnostics missingEffectError:on
    const handBuiltEmpty = (handlers: QueueHandlers<typeof PungGroup.messages>) => ({
      handle: handlers.handle,
      handlers: [],
    })
    // @ts-expect-error a hand-built empty list: the group's queues would have no consumer
    MessageQueue.handlers(PungGroup, handBuiltEmpty, noServices)
  })

  it.effect('reports a body that does not decode, unrun, and logs its decode error', () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const consumers = yield* MessageQueue.consumers(PingGroup)
      const consumer = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)

      const response = yield* consumer({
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
    }).pipe(Effect.provide([layerPingHandlersTest(() => Effect.die('handler ran')), logger]))
  })
})

describe('MessageQueue.poll', () => {
  it.effect(
    "polls each queue of the contract at its URL over one build of its handlers' services",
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
        const RepliesBuilt = Layer.effect(
          Replies,
          Ref.updateAndGet(builds, (n) => Num.increment(n)).pipe(
            Effect.map((n) => ({ label: `build ${n}` })),
          ),
        )
        // Two groups over one services' Layer value, as two modules' groups share a pool.
        const handlers = Layer.mergeAll(
          MessageQueue.handlers(
            PingGroup,
            (group) =>
              group
                .handle(Pinged, ({ messageId }) => record(messageId))
                .handle(Ponged, () => Effect.void),
            { services: RepliesBuilt },
          ),
          MessageQueue.handlers(
            PungGroup,
            (group) => group.handle(Punged, ({ ping }) => record(ping)),
            { services: RepliesBuilt },
          ),
        )
        // Each queue's URL hands out its one message once, then nothing.
        const bodies = new Map([
          ['http://sqs.test/0/pinged', buildPinged('m1')],
          ['http://sqs.test/0/punged', JSON.stringify({ _tag: 'Punged', ping: 'p1' })],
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

        const polling = yield* MessageQueue.poll(MessageQueue.contract([PingGroup, PungGroup]), {
          pinged: 'http://sqs.test/0/pinged',
          ponged: 'http://sqs.test/0/ponged',
          punged: 'http://sqs.test/0/punged',
        }).pipe(Effect.provide([handlers, sqs]), Effect.forkChild)
        yield* Deferred.await(handled)
        yield* Fiber.interrupt(polling)

        assert.strictEqual(yield* Ref.get(builds), 1)
        assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), [
          'build 1 m1',
          'build 1 p1',
        ])
      }),
  )

  it('refuses at compile time a contract whose group has no handlers provided', () => {
    const poll = MessageQueue.poll(MessageQueue.contract([PingGroup, PungGroup]), {})
    const handlers = layerPingHandlersTest(() => Effect.void)

    const every: Effect.Effect<void, unknown, SQSService> = poll.pipe(
      Effect.provide(
        Layer.mergeAll(
          handlers,
          MessageQueue.handlers(
            PungGroup,
            (group) => group.handle(Punged, () => Effect.void),
            noServices,
          ),
        ),
      ),
    )
    // Off around the case alone: `@ts-expect-error` takes tsc's error, never the plugin's.
    // @effect-diagnostics missingEffectContext:off
    // @ts-expect-error `PungGroup`'s handlers are not provided: nothing would read its queue
    const lacking: Effect.Effect<void, unknown, SQSService> = poll.pipe(Effect.provide(handlers))
    // @effect-diagnostics missingEffectContext:on
    void [every, lacking]
  })
})

describe('MessageQueue.subscriber', () => {
  it("refuses at compile time a layer that lacks the services its groups' handlers read", () => {
    const subscribe = MessageQueue.subscriber(MessageQueue.contract([PingGroup]), [
      layerPingHandlersTest(
        Effect.fnUntraced(function* () {
          yield* Replies
        }),
      ),
    ])
    // Never run: the queue's resource is the host's, as the layer's check is tsc's.
    const queue = Effect.die('the queue is not read')

    void subscribe(Pinged, { queue, layer: Layer.succeed(Replies, { label: 'reply' }) })
    // @ts-expect-error the layer provides Titles, not the Replies the handler reads
    void subscribe(Pinged, { queue, layer: Layer.succeed(Titles, { label: 'title' }) })
  })

  it('refuses at compile time a message of no group of its contract', () => {
    const subscribe = MessageQueue.subscriber(MessageQueue.contract([PingGroup]), [
      layerPingHandlersTest(() => Effect.void),
    ])
    const queue = Effect.die('the queue is not read')

    void subscribe(Pinged, { queue, layer: Layer.empty })
    // @ts-expect-error `Punged` is in no group of the contract: no handlers Layer would read it
    void subscribe(Punged, { queue, layer: Layer.empty })
  })

  it("requires of the layer the services of every group's handlers", () => {
    const contract = MessageQueue.contract([PingGroup, PungGroup])
    const pings = layerPingHandlersTest(
      Effect.fnUntraced(function* () {
        yield* Replies
      }),
    )
    const pungs = MessageQueue.handlers(
      PungGroup,
      (handlers) =>
        handlers.handle(
          Punged,
          Effect.fnUntraced(function* () {
            yield* Titles
          }),
        ),
      noServices,
    )
    const subscribe = MessageQueue.subscriber(contract, [pings, pungs])
    const queue = Effect.die('the queue is not read')
    const layer = Layer.mergeAll(
      Layer.succeed(Replies, { label: 'reply' }),
      Layer.succeed(Titles, { label: 'title' }),
    )

    void subscribe(Punged, { queue, layer })
    // @ts-expect-error the layer lacks Titles, which `PungGroup`'s handler reads
    void subscribe(Punged, { queue, layer: Layer.succeed(Replies, { label: 'reply' }) })
  })

  it("refuses at compile time a contract's group with no handlers Layer", () => {
    const contract = MessageQueue.contract([PingGroup, PungGroup])
    const pings = layerPingHandlersTest(() => Effect.void)
    const pungs = MessageQueue.handlers(
      PungGroup,
      (handlers) => handlers.handle(Punged, () => Effect.void),
      noServices,
    )

    void MessageQueue.subscriber(contract, [pings, pungs])
    // @ts-expect-error `PungGroup` has no handlers Layer: its Lambda would have no consumer
    void MessageQueue.subscriber(contract, [pings])
  })
})
