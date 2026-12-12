import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Cause,
  Context,
  Duration,
  Effect,
  Layer,
  Order,
  Ref,
  Schema,
  Scope,
} from 'effect'

import { recordLogs } from '@app-template/packages/testing'

import { MessageQueue } from '#aws/queue/message-queue'
import { QueueError } from '#aws/queue/queue-error'
import { Queues } from '#aws/queue/queues'
import { layerMessageQueueTest, readListener } from '#testing/aws/queue/queue.test-fake'

class Replies extends Context.Service<Replies, { readonly label: string }>()(
  '@app-template/packages/aws/queue/Replies',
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
          Queues.make(PingedQueue, PongedQueue)
            .layerSendFromUrls(urls)
            .pipe(Layer.provide(layerSqsSends(sent))),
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
            Queues.make(PingedQueue)
              .layerSendFromUrls({ pinged: urls.pinged })
              .pipe(Layer.provide(sqs)),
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

  it('refuses at compile time a queue whose name is no literal', () => {
    const name: string = 'pinged'
    // @ts-expect-error a `string` name: the list could no longer tell its queues apart
    void MessageQueue.Class<unknown>()(name, { message: Pinged, ...delivery })
  })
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
