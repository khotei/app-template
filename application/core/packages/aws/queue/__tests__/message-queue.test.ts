import { SQSService } from '@effect-aws/client-sqs'

import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  Cause,
  Config,
  ConfigProvider,
  Effect,
  Exit,
  Layer,
  Order,
  Struct,
} from 'effect'
import { Spy } from 'effect/testing'

import { issuePathsOf, ranWith, recordLogs } from '@app-template/packages/testing'

import { MessageQueue } from '#aws/queue/message-queue'
import { QueueError } from '#aws/queue/queue-error'
import { Queues } from '#aws/queue/queues'
import {
  buildPingedBody,
  Pinged,
  PingedQueue,
  Ponged,
  PongedQueue,
  urls,
} from '#testing/aws/queue/queue.test-fixture'

const pinged = new Pinged({ chatId: 'c1', messageId: 'm1' })

const buildRecord = (messageId: string, body: string) => ({ body, messageId })

interface Sent {
  readonly url: string | undefined
  readonly body: string | undefined
}

/** SQS recording the URL and the body of each message sent in `sent`. */
const layerSqsSendsTest = (sent: (message: Sent) => Effect.Effect<void>) =>
  Layer.mock(SQSService, {
    sendMessage: ({ QueueUrl, MessageBody }) =>
      sent({ body: MessageBody, url: QueueUrl }).pipe(Effect.as({ $metadata: {} })),
  })

describe('MessageQueue.Class', () => {
  describe('send', () => {
    it.effect("sends each message, encoded by its schema, to its queue's URL", () =>
      Effect.gen(function* () {
        const sent = Spy.effect((_message: Sent) => Effect.void)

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

        assert.deepStrictEqual(yield* ranWith(sent), [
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

          const error = yield* Effect.gen(function* () {
            const pings = yield* PingedQueue
            yield* pings.send(pinged)
          }).pipe(
            Effect.provide(
              Queues.make(PongedQueue, PingedQueue)
                .layerSendFromUrls(urls)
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

    it.effect("logs a send that dies as one that fails, under the message's ids", () => {
      const { logs, layer: logger } = recordLogs('queue', 'chatId', 'messageId')
      const sqs = Layer.mock(SQSService, { sendMessage: () => Effect.die('the client is gone') })
      return Effect.gen(function* () {
        const pings = yield* PingedQueue

        const exit = yield* pings.send(pinged).pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(logs, [
          {
            annotations: { chatId: 'c1', messageId: 'm1', queue: 'pinged' },
            level: 'Error',
            message: 'message not queued',
          },
        ])
      }).pipe(
        Effect.provide([
          Queues.make(PongedQueue, PingedQueue).layerSendFromUrls(urls).pipe(Layer.provide(sqs)),
          logger,
        ]),
      )
    })
  })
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
      const seen = Spy.effect((_messageId: string) => Effect.void)
      const consume = MessageQueue.buildConsume(PingedQueue, ({ messageId }) =>
        seen(messageId).pipe(
          Effect.andThen(messageId === 'boom' ? Effect.die('boom') : Effect.void),
        ),
      )

      const response = yield* consume({
        Records: [
          buildRecord('a', buildPingedBody('ok')),
          buildRecord('b', buildPingedBody('boom')),
        ],
      })

      assert.deepStrictEqual(response, { batchItemFailures: [{ itemIdentifier: 'b' }] })
      assert.deepStrictEqual(Arr.sort(yield* ranWith(seen), Order.String), ['boom', 'ok'])
    }),
  )

  it.effect("logs a handler's defect under the record's queue and id", () => {
    const { logs, layer: logger } = recordLogs('queue', 'queueMessageId')
    return Effect.gen(function* () {
      const consume = MessageQueue.buildConsume(PingedQueue, ({ messageId }) =>
        messageId === 'boom' ? Effect.die('boom') : Effect.void,
      )

      const response = yield* consume({
        Records: [
          buildRecord('a', buildPingedBody('boom')),
          buildRecord('b', buildPingedBody('ok')),
        ],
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
