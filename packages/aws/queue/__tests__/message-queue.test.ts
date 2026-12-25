import { SQSService } from '@effect-aws/client-sqs'

import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  Cause,
  Config,
  ConfigProvider,
  Duration,
  Effect,
  Layer,
  Order,
  Ref,
  Schema,
  Struct,
} from 'effect'

import { issuePathsOf, recordLogs } from '@app-template/packages/testing'

import { MessageQueue } from '#aws/queue/message-queue'
import { QueueError } from '#aws/queue/queue-error'
import { Queues } from '#aws/queue/queues'

const delivery = { maxReceiveCount: 3, visibilityTimeout: Duration.seconds(30) }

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

const buildRecord = (messageId: string, body: string) => ({ body, messageId })

/** The body of a `Pinged` of `messageId`. */
const buildPinged = (messageId: string) =>
  JSON.stringify({ _tag: 'Pinged', chatId: 'c1', messageId })

type Sent = ReadonlyArray<{ readonly url: string | undefined; readonly body: string | undefined }>

/** SQS recording the URL and the body of each message sent in `sent`. */
const layerSqsSendsTest = (sent: Ref.Ref<Sent>) =>
  Layer.mock(SQSService, {
    sendMessage: ({ QueueUrl, MessageBody }) =>
      Ref.update(sent, (all) => Arr.append(all, { body: MessageBody, url: QueueUrl })).pipe(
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
            .pipe(Layer.provide(layerSqsSendsTest(sent))),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [
        { body: '{"_tag":"Pinged","chatId":"c1","messageId":"m1"}', url: urls.pinged },
        { body: '{"_tag":"Ponged","ping":"p1"}', url: urls.ponged },
      ])
    }),
  )

  it.effect(
    "fails a send SQS's client fails with a QueueError of its cause that names the queue, logged under the message's ids",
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
        assert.strictEqual(error.message, 'a send to the queue pinged failed')
        assert.deepStrictEqual(
          Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations'])),
          [
            {
              annotations: { chatId: 'c1', messageId: 'm1', queue: 'pinged' },
              level: 'Error',
              message: 'message not queued',
            },
          ],
        )
        assert.strictEqual(logs[0]?.error, error)
      }).pipe(Effect.provide(logger))
    },
  )
})

describe('MessageQueue.layerClientFromConfig', () => {
  it.effect("fails as its settings' config fails, with that config's error", () =>
    Effect.gen(function* () {
      const refusal = new ConfigProvider.SourceError({ message: 'the settings are unreadable' })
      const config = Config.fail(refusal)

      const error = yield* MessageQueue.layerClientFromConfig(config).pipe(Layer.build, Effect.flip)

      assert.instanceOf(error, Config.ConfigError)
      assert.strictEqual(error.cause, refusal)
    }),
  )
})

describe('MessageQueue.buildConsume', () => {
  it.effect('reports a record whose handler dies, and acknowledges the others', () =>
    Effect.gen(function* () {
      const seen = yield* Ref.make<ReadonlyArray<string>>([])
      const consume = MessageQueue.buildConsume(PingedQueue, ({ messageId }) =>
        Ref.update(seen, (all) => Arr.append(all, messageId)).pipe(
          Effect.andThen(messageId === 'boom' ? Effect.die('boom') : Effect.void),
        ),
      )

      const response = yield* consume({
        Records: [buildRecord('a', buildPinged('ok')), buildRecord('b', buildPinged('boom'))],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'b' }] })
      assert.deepStrictEqual(Arr.sort(yield* Ref.get(seen), Order.String), ['boom', 'ok'])
    }),
  )

  it.effect("logs a handler's defect under the record's queue and id", () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const consume = MessageQueue.buildConsume(PingedQueue, ({ messageId }) =>
        messageId === 'boom' ? Effect.die('boom') : Effect.void,
      )

      const response = yield* consume({
        Records: [buildRecord('a', buildPinged('boom')), buildRecord('b', buildPinged('ok'))],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
      assert.deepStrictEqual(logs, [
        {
          annotations: { queue: 'pinged', queueMessageId: 'a' },
          level: 'Error',
          message: 'queue message failed',
        },
      ])
    }).pipe(Effect.provide(logger))
  })

  it.effect('reports a body that does not decode, unrun, and logs its decode error', () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const consume = MessageQueue.buildConsume(PingedQueue, () => Effect.die('handler ran'))

      const response = yield* consume({
        Records: [buildRecord('a', '{"_tag":"Pinged","chatId":1}')],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'a' }] })
      assert.deepStrictEqual(
        Arr.map(logs, ({ level, message, annotations, error }) => ({
          annotations,
          error: issuePathsOf(error),
          level,
          message,
        })),
        [
          {
            annotations: { queue: 'pinged', queueMessageId: 'a' },
            error: [['chatId']],
            level: 'Error',
            message: 'queue message does not decode',
          },
        ],
      )
    }).pipe(Effect.provide(logger))
  })
})
