import { assert, describe, it } from '@effect/vitest'
import { SQSService } from '@effect-aws/client-sqs'
import {
  Array as Arr,
  Cause,
  Config,
  ConfigProvider,
  Deferred,
  Effect,
  Fiber,
  Layer,
  pipe,
  Ref,
  Result,
  Schema,
} from 'effect'
import { TestClock } from 'effect/testing'

import { recordLogs } from '@app-template/packages/testing'

import { Queue } from '#aws/queue/queue'
import { QueueError } from '#aws/queue/queue-error'
import type { SqsEvent } from '#aws/queue/sqs-event'

/** A consume that runs `handle` on each record's body, every record acknowledged. */
const buildConsume =
  (handle: (body: string) => Effect.Effect<unknown>) =>
  ({ Records }: SqsEvent) =>
    Effect.forEach(Records, ({ body }) => handle(body), { discard: true }).pipe(
      Effect.as({ batchItemFailures: [] }),
    )

const queueUrl = 'http://sqs.test/000000000000/pinged-a1b2'

/** A message of the queue whose body is `ping`. */
const buildMessage = (ping: string) => ({
  MessageId: ping,
  ReceiptHandle: `receipt-${ping}`,
  Body: ping,
})

/** A call SQS took: its action, the queue's URL, the visibility it asked for, its entries' ids. */
interface Asked {
  readonly action: 'receive' | 'delete' | 'hide'
  readonly url: string | undefined
  readonly visibility?: number | undefined
  readonly ids?: ReadonlyArray<string | undefined>
}

/**
 * SQS handing out `batches` in order, then waiting on the next receive for good, and recording
 * each call in `asked`; a batch of `'fail'` is a receive that fails, a delete of the message
 * `undeletable` fails, and a hide or a delete refuses the entry of the message `refused`.
 */
/** The entries of a batch call that SQS refuses: the one of the message `refused`. */
const refuseEntries = (
  Entries: ReadonlyArray<{ Id: string | undefined; ReceiptHandle?: string | undefined }>,
) =>
  Arr.filterMap(Entries, ({ Id, ReceiptHandle }) =>
    ReceiptHandle === 'receipt-refused'
      ? Result.succeed({
          Id,
          SenderFault: true,
          Code: 'ReceiptHandleIsInvalid',
          Message: 'receipt expired',
        })
      : Result.failVoid,
  )

const layerSqs = (
  batches: ReadonlyArray<Array<ReturnType<typeof buildMessage>> | 'fail'>,
  asked: Ref.Ref<ReadonlyArray<Asked>>,
) => {
  const left = Ref.makeUnsafe(batches)
  return Layer.mock(SQSService, {
    getQueueAttributes: () =>
      Effect.succeed({ Attributes: { VisibilityTimeout: '900' }, $metadata: {} }),
    receiveMessage: ({ QueueUrl, VisibilityTimeout }) =>
      Ref.update(
        asked,
        Arr.append<Asked>({ action: 'receive', url: QueueUrl, visibility: VisibilityTimeout }),
      ).pipe(
        Effect.andThen(Ref.modify(left, (all) => [Arr.head(all), Arr.drop(all, 1)])),
        Effect.flatMap((found) => Effect.fromOption(found)),
        Effect.catch(() => Effect.never),
        Effect.flatMap((Messages) =>
          Messages === 'fail'
            ? Effect.fail(new Cause.TimeoutError('receive refused'))
            : Effect.succeed(Messages),
        ),
        Effect.map((Messages) => ({ Messages, $metadata: {} })),
      ),
    changeMessageVisibilityBatch: ({ QueueUrl, Entries = [] }) =>
      Ref.update(
        asked,
        Arr.append<Asked>({
          action: 'hide',
          url: QueueUrl,
          visibility: Entries[0]?.VisibilityTimeout,
          ids: Arr.map(Entries, ({ Id }) => Id),
        }),
      ).pipe(Effect.as({ Successful: [], Failed: refuseEntries(Entries), $metadata: {} })),
    deleteMessageBatch: ({ QueueUrl, Entries = [] }) =>
      Ref.update(
        asked,
        Arr.append<Asked>({
          action: 'delete',
          url: QueueUrl,
          ids: Arr.map(Entries, ({ Id }) => Id),
        }),
      ).pipe(
        Effect.andThen(
          Arr.some(Entries, ({ ReceiptHandle }) => ReceiptHandle === 'receipt-undeletable')
            ? Effect.fail(new Cause.TimeoutError('delete refused'))
            : Effect.succeed({ Successful: [], Failed: refuseEntries(Entries), $metadata: {} }),
        ),
      ),
  })
}

describe('Queue.poll', () => {
  it.effect('runs consume on each batch of the queue at the URL given', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const consume = buildConsume((ping) => Deferred.succeed(handled, ping))

      const polling = yield* Queue.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqs([[buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      const ping = yield* Deferred.await(handled)
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
      const urls = Arr.map(yield* Ref.get(asked), ({ url }) => url)
      assert.deepStrictEqual(Arr.dedupe(urls), [queueUrl])
    }),
  )

  it.effect('handles a later batch while an earlier batch is still being handled', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const consume = buildConsume((ping) =>
        ping === 'slow' ? Effect.never : Deferred.succeed(handled, ping),
      )

      const polling = yield* Queue.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqs([[buildMessage('slow')], [buildMessage('quick')]], asked)),
        Effect.forkChild,
      )
      const ping = yield* Deferred.await(handled)
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'quick')
    }),
  )

  it.effect(
    'hides a batch for a short time and hides it again while it is handled, so a stopped process gives it back soon',
    () =>
      Effect.gen(function* () {
        const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
        const consume = buildConsume(() => Effect.never)

        const polling = yield* Queue.poll(queueUrl, consume).pipe(
          Effect.provide(layerSqs([[buildMessage('slow')]], asked)),
          Effect.forkChild,
        )
        yield* TestClock.adjust('25 seconds')
        yield* Fiber.interrupt(polling)

        const calls = yield* Ref.get(asked)
        const received = Arr.filter(calls, ({ action }) => action === 'receive')
        const hidden = Arr.filter(calls, ({ action }) => action === 'hide')
        assert.isTrue(Arr.every(received, ({ visibility }) => visibility === 30))
        assert.deepStrictEqual(
          Arr.map(hidden, ({ visibility }) => visibility),
          [30, 30],
        )
      }),
  )

  it.effect('receives again after a receive fails, logging its failure', () => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const consume = buildConsume((ping) => Deferred.succeed(handled, ping))

      const polling = yield* Queue.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqs(['fail', [buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      yield* TestClock.adjust('5 seconds')
      const ping = yield* Deferred.await(handled).pipe(Effect.raceFirst(Fiber.join(polling)))
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
      assert.deepStrictEqual(Arr.map(logs, Arr.take(2)), [['Warn', 'Receiving again']])
      assert.instanceOf(logs[0]?.[2], Cause.TimeoutError)
    }).pipe(Effect.provide(logger))
  })

  it.effect('handles the next batch after a delete fails, logging its failure', () => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const consume = buildConsume((ping) =>
        ping === 'undeletable' ? Effect.void : Deferred.succeed(handled, ping),
      )

      const polling = yield* Queue.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqs([[buildMessage('undeletable')], [buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      const ping = yield* Deferred.await(handled).pipe(Effect.raceFirst(Fiber.join(polling)))
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
      assert.deepStrictEqual(Arr.map(logs, Arr.take(2)), [
        ['Warn', 'The queue delivers the batch again'],
      ])
      assert.instanceOf(logs[0]?.[2], Cause.TimeoutError)
    }).pipe(Effect.provide(logger))
  })

  it.effect("names a batch call's entries by their messages' indexes in the call", () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const consume = ({ Records }: SqsEvent) =>
        Effect.succeed({
          batchItemFailures: pipe(
            Records,
            Arr.take(1),
            Arr.map(({ messageId }) => ({ itemIdentifier: messageId })),
          ),
        })

      const polling = yield* Queue.poll(queueUrl, consume).pipe(
        Effect.provide(
          layerSqs([[buildMessage('retried'), buildMessage('p1'), buildMessage('p2')]], asked),
        ),
        Effect.forkChild,
      )
      const calls = yield* Effect.yieldNow.pipe(
        Effect.andThen(Ref.get(asked)),
        Effect.repeat({ until: Arr.some(({ action }) => action === 'delete') }),
      )
      yield* Fiber.interrupt(polling)

      assert.deepStrictEqual(
        Arr.filterMap(calls, ({ action, ids }) =>
          action === 'receive' ? Result.failVoid : Result.succeed([action, ids]),
        ),
        [
          ['hide', ['0']],
          ['delete', ['0', '1']],
        ],
      )
    }),
  )

  it.effect.each([
    { call: 'delete', retried: [], logged: 'message not deleted' },
    { call: "hide for the queue's visibility", retried: ['refused'], logged: 'message not hidden' },
  ])(
    'logs each message whose $call SQS refuses, with its id, the code and the reason',
    ({ retried, logged }) => {
      const { logs, layer: logger } = recordLogs('queueMessageId', 'code', 'reason')
      return Effect.gen(function* () {
        const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
        const consume = ({ Records }: SqsEvent) =>
          Effect.succeed({
            batchItemFailures: Arr.filterMap(Records, ({ messageId }) =>
              Arr.contains(retried, messageId)
                ? Result.succeed({ itemIdentifier: messageId })
                : Result.failVoid,
            ),
          })

        const polling = yield* Queue.poll(queueUrl, consume).pipe(
          Effect.provide(layerSqs([[buildMessage('p1'), buildMessage('refused')]], asked)),
          Effect.forkChild,
        )
        yield* Effect.yieldNow.pipe(
          Effect.repeat({ until: () => Arr.isReadonlyArrayNonEmpty(logs) }),
        )
        yield* Fiber.interrupt(polling)

        assert.deepStrictEqual(logs, [
          ['Warn', logged, 'refused', 'ReceiptHandleIsInvalid', 'receipt expired'],
        ])
      }).pipe(Effect.provide(logger))
    },
  )
})

/** SQS recording the URL and the body of each message sent in `sent`. */
const layerSqsSends = (
  sent: Ref.Ref<ReadonlyArray<readonly [string | undefined, string | undefined]>>,
) =>
  Layer.mock(SQSService, {
    sendMessage: ({ QueueUrl, MessageBody }) =>
      Ref.update(sent, Arr.append([QueueUrl, MessageBody] as const)).pipe(
        Effect.as({ $metadata: {} }),
      ),
  })

describe('Queue.layerFromUrls', () => {
  it.effect('sends a body to the URL its queue name maps to', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<
        ReadonlyArray<readonly [string | undefined, string | undefined]>
      >([])

      yield* Effect.gen(function* () {
        const queue = yield* Queue
        yield* queue.send('pinged', '{"ping":"p1"}')
      }).pipe(
        Effect.provide(
          Queue.layerFromUrls({ pinged: queueUrl }).pipe(Layer.provide(layerSqsSends(sent))),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [[queueUrl, '{"ping":"p1"}']])
    }),
  )

  it.effect('fails with a QueueError for a queue name it holds no URL for', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<
        ReadonlyArray<readonly [string | undefined, string | undefined]>
      >([])

      const error = yield* Effect.gen(function* () {
        const queue = yield* Queue
        return yield* queue.send('other', '{}')
      }).pipe(
        Effect.provide(
          Queue.layerFromUrls({ pinged: queueUrl }).pipe(Layer.provide(layerSqsSends(sent))),
        ),
        Effect.flip,
      )

      assert.instanceOf(error, QueueError)
      assert.deepStrictEqual(yield* Ref.get(sent), [])
    }),
  )
})

describe('Queue.layerFromConfig', () => {
  it.effect('sends a body to the URL its queue name maps to in the record the Config reads', () =>
    Effect.gen(function* () {
      const sent = yield* Ref.make<
        ReadonlyArray<readonly [string | undefined, string | undefined]>
      >([])

      yield* Effect.gen(function* () {
        const queue = yield* Queue
        yield* queue.send('pinged', '{"ping":"p1"}')
      }).pipe(
        Effect.provide(
          Queue.layerFromConfig(Config.Record(Schema.String, Schema.String, 'QUEUE_URLS')).pipe(
            Layer.provide([
              layerSqsSends(sent),
              ConfigProvider.layer(
                ConfigProvider.fromUnknown({
                  QUEUE_URLS: `pinged=${queueUrl},other=http://sqs.test/0/other`,
                }),
              ),
            ]),
          ),
        ),
      )

      assert.deepStrictEqual(yield* Ref.get(sent), [[queueUrl, '{"ping":"p1"}']])
    }),
  )
})
