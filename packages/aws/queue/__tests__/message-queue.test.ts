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
  Order,
  pipe,
  Ref,
  Schema,
} from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { MessageQueue } from '#aws/queue/message-queue'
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

const PingQueue = MessageQueue.of([Pinged, Ponged])

/** `PingQueue` over a `Queue` that puts each body through `send`. */
const layerPingQueueTest = (send: Context.Service.Shape<typeof Queue>['send']) =>
  PingQueue.layer.pipe(Layer.provide(Layer.succeed(Queue, { send })))

const pinged = new Pinged({ chatId: 'c1', messageId: 'm1' })

const buildRecord = (messageId: string, body: string) => ({ messageId, body })

/** The body of a `Pinged` of `messageId`. */
const buildPinged = (messageId: string) =>
  JSON.stringify({ _tag: 'Pinged', chatId: 'c1', messageId })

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

  it('refuses at compile time a message of another list and two messages on one queue', () => {
    void Effect.gen(function* () {
      const queue = yield* PingQueue
      // @ts-expect-error a message the list lacks has no queue to go to
      yield* queue.send(new Punged({ ping: 'p1' }))
    })
    // @ts-expect-error two messages on one queue: a consumer would decode one by the other
    void MessageQueue.of([Pinged, Repinged])
  })
})

describe('MessageQueue.consumers', () => {
  it.effect('reports a record whose handler dies, and acknowledges the others', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const consumers = MessageQueue.consumers(
        [Pinged],
        [
          MessageQueue.on(Pinged, ({ messageId }) =>
            Ref.update(seen, Arr.append(messageId)).pipe(
              Effect.andThen(messageId === 'boom' ? Effect.die('boom') : Effect.void),
            ),
          ),
        ],
      )
      const consumer = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)

      const response = yield* consumer.consume({
        Records: [buildRecord('a', buildPinged('ok')), buildRecord('b', buildPinged('boom'))],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'b' }] })
      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['boom', 'ok'])
    }),
  )

  it.effect(
    "reports a record whose handler dies, and logs the defect under the record's queue",
    () => {
      const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
      return Effect.gen(function* () {
        const consumers = MessageQueue.consumers(
          [Pinged],
          [
            MessageQueue.on(Pinged, ({ messageId }) =>
              messageId === 'boom' ? Effect.die('boom') : Effect.void,
            ),
          ],
        )
        const consumer = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)

        const response = yield* consumer.consume({
          Records: [buildRecord('a', buildPinged('boom')), buildRecord('b', buildPinged('ok'))],
        })

        assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
        assert.deepStrictEqual(logs, [['Error', 'queue message failed', 'pinged', 'a']])
      }).pipe(Effect.provide(logger))
    },
  )

  it.effect(
    "keys each queue's consumer by its name, each over the services its handler reads",
    () =>
      Effect.gen(function* () {
        const seen = yield* Ref.make<ReadonlyArray<string>>([])
        const consumers = MessageQueue.consumers(
          [Pinged, Ponged],
          [
            MessageQueue.on(
              Pinged,
              Effect.fnUntraced(function* ({ messageId }: Pinged) {
                const { label } = yield* Replies
                yield* Ref.update(seen, Arr.append(`${label} ${messageId}`))
              }),
            ),
            MessageQueue.on(
              Ponged,
              Effect.fnUntraced(function* ({ ping }: Ponged) {
                const { label } = yield* Titles
                yield* Ref.update(seen, Arr.append(`${label} ${ping}`))
              }),
            ),
          ],
        )
        const pings = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)
        const pongs = yield* pipe(consumers.get('ponged'), Effect.fromNullishOr)

        yield* pings.consume({ Records: [buildRecord('a', buildPinged('p1'))] })
        yield* pongs.consume({
          Records: [buildRecord('b', JSON.stringify({ _tag: 'Ponged', ping: 'p2' }))],
        })

        assert.deepStrictEqual(Arr.sort([...consumers.keys()], Order.String), ['pinged', 'ponged'])
        assert.deepStrictEqual(yield* Ref.get(seen), ['reply p1', 'title p2'])
      }).pipe(
        Effect.provideService(Replies, { label: 'reply' }),
        Effect.provideService(Titles, { label: 'title' }),
      ),
  )

  it('refuses at compile time a list of handlers that is not one per listed message', () => {
    const onPinged = MessageQueue.on(Pinged, () => Effect.void)
    const onPonged = MessageQueue.on(Ponged, () => Effect.void)
    const withUnlisted = [onPinged, onPonged, MessageQueue.on(Punged, () => Effect.void)] as const
    // @ts-expect-error a listed message with no handler: nothing would read its queue
    MessageQueue.consumers([Pinged, Ponged], [onPinged])
    // @ts-expect-error a message the list lacks
    MessageQueue.consumers([Pinged, Ponged], withUnlisted)
    // @ts-expect-error the same message twice
    MessageQueue.consumers([Pinged, Ponged], [onPinged, onPonged, onPinged])
    // @ts-expect-error no handler at all
    MessageQueue.consumers([Pinged, Ponged], [])
    // @ts-expect-error a handler of another message
    MessageQueue.on(Ponged, (message: Pinged) => Effect.succeed(message))
    // @ts-expect-error a handler that fails: it settles every error or dies
    // @effect-diagnostics-next-line missingEffectError:off
    MessageQueue.on(Ponged, () => Effect.fail('boom'))
    const failing = { message: Pinged, handle: () => Effect.fail('x') }
    // @ts-expect-error a hand-built handler that fails, past `MessageQueue.on`
    // @effect-diagnostics-next-line missingEffectError:off
    MessageQueue.consumers([Pinged], [failing])
    const onRepinged = MessageQueue.on(Repinged, () => Effect.void)
    // @ts-expect-error two messages on one queue: its consumer would decode one by the other
    MessageQueue.consumers([Pinged, Repinged], [onPinged, onRepinged])
  })

  it.effect('reports a body that does not decode, unrun, and logs its decode error', () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const consumers = MessageQueue.consumers(
        [Pinged],
        [MessageQueue.on(Pinged, () => Effect.die('handler ran'))],
      )
      const consumer = yield* pipe(consumers.get('pinged'), Effect.fromNullishOr)

      const response = yield* consumer.consume({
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
    }).pipe(Effect.provide(logger))
  })
})

describe('MessageQueue.poll', () => {
  it.effect('polls each queue at its URL over one build of its layer', () =>
    Effect.gen(function* () {
      const builds = yield* Ref.make(0)
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const handled = yield* Deferred.make<void>()
      const consumers = MessageQueue.consumers(
        [Pinged, Ponged],
        [
          MessageQueue.on(
            Pinged,
            Effect.fnUntraced(function* ({ messageId }: Pinged) {
              const { label } = yield* Replies
              yield* Ref.update(seen, Arr.append(`${label} ${messageId}`))
            }),
          ),
          MessageQueue.on(
            Ponged,
            Effect.fnUntraced(function* ({ ping }: Ponged) {
              const { label } = yield* Replies
              const all = yield* Ref.updateAndGet(seen, Arr.append(`${label} ${ping}`))
              if (all.length === 2) yield* Deferred.succeed(handled, undefined)
            }),
          ),
        ],
      )
      const RepliesBuilt = Layer.effect(
        Replies,
        Ref.updateAndGet(builds, (n) => n + 1).pipe(Effect.map((n) => ({ label: `build ${n}` }))),
      )
      // Each queue's URL hands out its one message once, then nothing.
      const bodies = new Map([
        ['http://sqs.test/0/pinged', buildPinged('m1')],
        ['http://sqs.test/0/ponged', JSON.stringify({ _tag: 'Ponged', ping: 'p1' })],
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

      const polling = yield* MessageQueue.poll(consumers, {
        queueUrls: { pinged: 'http://sqs.test/0/pinged', ponged: 'http://sqs.test/0/ponged' },
        layer: RepliesBuilt,
      }).pipe(Effect.provide(sqs), Effect.forkChild)
      yield* Deferred.await(handled)
      yield* Fiber.interrupt(polling)

      assert.strictEqual(yield* Ref.get(builds), 1)
      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), [
        'build 1 m1',
        'build 1 p1',
      ])
    }),
  )
})

describe('MessageQueue.subscriber', () => {
  it("refuses at compile time a layer that lacks the services its consumers' handlers read", () => {
    const subscribe = MessageQueue.subscriber(
      MessageQueue.consumers(
        [Pinged],
        [
          MessageQueue.on(
            Pinged,
            Effect.fnUntraced(function* () {
              yield* Replies
            }),
          ),
        ],
      ),
    )
    // Never run: the queue's resource is the host's, as the layer's check is tsc's.
    const queue = Effect.die('the queue is not read')

    void subscribe(Pinged, { queue, layer: Layer.succeed(Replies, { label: 'reply' }) })
    // @ts-expect-error the layer provides Titles, not the Replies the handler reads
    void subscribe(Pinged, { queue, layer: Layer.succeed(Titles, { label: 'title' }) })
  })
})
