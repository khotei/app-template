import { SQSService } from '@effect-aws/client-sqs'

import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  Cause,
  Deferred,
  Effect,
  Exit,
  Fiber,
  Layer,
  pipe,
  Ref,
  Result,
  Struct,
} from 'effect'
import { TestClock } from 'effect/testing'

import { recordLogs } from '@app-template/packages/testing'

import { QueuePoll } from '#aws/queue/queue-poll'
import type { SqsEvent } from '#aws/queue/sqs-event'

/** A consume that runs `handle` on each record's body, every record acknowledged. */
const buildConsume =
  (handle: (body: string) => Effect.Effect<unknown>) =>
  ({ Records }: SqsEvent) =>
    Effect.forEach(Records, ({ body }) => handle(body), { discard: true }).pipe(
      Effect.as({ batchItemFailures: [] }),
    )

const queueUrl = 'http://sqs.test/000000000000/pinged-a1b2'
const receiveRefused = new Cause.TimeoutError('receive refused')
const deleteRefused = new Cause.TimeoutError('delete refused')
const hideRefused = new Cause.TimeoutError('hide refused')
const hideDefect = 'hide died'

/** A message of the queue whose body is `ping`. */
const buildMessage = (ping: string) => ({
  Body: ping,
  MessageId: ping,
  ReceiptHandle: `receipt-${ping}`,
})

/**
 * A call SQS took: its action, the queue's URL, the visibility it asked for, its entries' ids and
 * the receipts of the messages they name.
 */
interface Asked {
  readonly action: 'delete' | 'hide' | 'receive'
  readonly url: string | undefined
  readonly visibility?: number | undefined
  readonly ids?: ReadonlyArray<string | undefined>
  readonly receipts?: ReadonlyArray<string | undefined>
}

/** The entries of a batch call that SQS refuses: the one of the message `refused`. */
const refuseEntries = (
  Entries: ReadonlyArray<{ Id: string | undefined; ReceiptHandle?: string | undefined }>,
) =>
  Arr.filterMap(Entries, ({ Id, ReceiptHandle }) =>
    ReceiptHandle === 'receipt-refused'
      ? Result.succeed({
          Code: 'ReceiptHandleIsInvalid',
          Id,
          Message: 'receipt expired',
          SenderFault: true,
        })
      : Result.failVoid,
  )

/**
 * A recorder standing in for SQS: hands out `batches` in order, then waits on the next receive for
 * good, and records each call in `asked`; a batch of `'fail'` is a receive that fails, a delete of
 * the message `undeletable` fails, as does a hide of the message `unhidable`, a hide of the message
 * `defective` dies, and a hide or a delete refuses the entry of the message `refused`.
 */
const layerSqsTest = (
  batches: ReadonlyArray<Array<ReturnType<typeof buildMessage>> | 'fail'>,
  asked: Ref.Ref<ReadonlyArray<Asked>>,
) => {
  const left = Ref.makeUnsafe(batches)
  return Layer.mock(SQSService, {
    changeMessageVisibilityBatch: ({ QueueUrl, Entries = [] }) =>
      Ref.update(asked, (all) =>
        Arr.append(all, {
          action: 'hide',
          ids: Arr.map(Entries, ({ Id }) => Id),
          receipts: Arr.map(Entries, ({ ReceiptHandle }) => ReceiptHandle),
          url: QueueUrl,
          visibility: Entries[0]?.VisibilityTimeout,
        }),
      ).pipe(
        Effect.andThen(
          Arr.some(Entries, ({ ReceiptHandle }) => ReceiptHandle === 'receipt-defective')
            ? Effect.die(hideDefect)
            : Effect.void,
        ),
        Effect.andThen(
          Arr.some(Entries, ({ ReceiptHandle }) => ReceiptHandle === 'receipt-unhidable')
            ? Effect.fail(hideRefused)
            : Effect.succeed({ $metadata: {}, Failed: refuseEntries(Entries), Successful: [] }),
        ),
      ),
    deleteMessageBatch: ({ QueueUrl, Entries = [] }) =>
      Ref.update(asked, (all) =>
        Arr.append(all, {
          action: 'delete',
          ids: Arr.map(Entries, ({ Id }) => Id),
          receipts: Arr.map(Entries, ({ ReceiptHandle }) => ReceiptHandle),
          url: QueueUrl,
        }),
      ).pipe(
        Effect.andThen(
          Arr.some(Entries, ({ ReceiptHandle }) => ReceiptHandle === 'receipt-undeletable')
            ? Effect.fail(deleteRefused)
            : Effect.succeed({ $metadata: {}, Failed: refuseEntries(Entries), Successful: [] }),
        ),
      ),
    getQueueAttributes: () =>
      Effect.succeed({ $metadata: {}, Attributes: { VisibilityTimeout: '900' } }),
    receiveMessage: ({ QueueUrl, VisibilityTimeout }) =>
      Ref.update(asked, (all) =>
        Arr.append(all, { action: 'receive', url: QueueUrl, visibility: VisibilityTimeout }),
      ).pipe(
        Effect.andThen(Ref.modify(left, (all) => [Arr.head(all), Arr.drop(all, 1)])),
        Effect.flatMap((found) => Effect.fromOption(found)),
        Effect.catch(() => Effect.never),
        Effect.flatMap((Messages) =>
          Messages === 'fail' ? Effect.fail(receiveRefused) : Effect.succeed(Messages),
        ),
        Effect.map((Messages) => ({ $metadata: {}, Messages })),
      ),
  })
}

describe('QueuePoll.poll', () => {
  it.effect('runs consume on each batch of the queue at the URL given', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const consume = buildConsume((ping) => Deferred.succeed(handled, ping))

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqsTest([[buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      const ping = yield* Deferred.await(handled)
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
      const urls = Arr.map(yield* Ref.get(asked), ({ url }) => url)
      assert.deepStrictEqual(Arr.dedupe(urls), [queueUrl])
    }),
  )

  it.effect('dies naming the queue when it reports no visibility, before any receive', () =>
    Effect.gen(function* () {
      const exit = yield* QueuePoll.poll(
        queueUrl,
        buildConsume(() => Effect.void),
      ).pipe(
        Effect.provide(
          Layer.mock(SQSService, {
            getQueueAttributes: () => Effect.succeed({ $metadata: {}, Attributes: {} }),
          }),
        ),
        Effect.exit,
      )

      assert.deepStrictEqual(
        Exit.findDefect(exit),
        Result.succeed(`${queueUrl} reported no VisibilityTimeout`),
      )
    }),
  )

  it.effect('handles a later batch while an earlier batch is still being handled', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const consume = buildConsume((ping) =>
        ping === 'slow' ? Effect.never : Deferred.succeed(handled, ping),
      )

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqsTest([[buildMessage('slow')], [buildMessage('quick')]], asked)),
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

        const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
          Effect.provide(layerSqsTest([[buildMessage('slow')]], asked)),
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

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqsTest(['fail', [buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      yield* TestClock.adjust('5 seconds')
      const ping = yield* Deferred.await(handled).pipe(Effect.raceFirst(Fiber.join(polling)))
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
        [{ level: 'Warn', message: 'Receiving again' }],
      )
      assert.strictEqual(logs[0]?.error, receiveRefused)
    }).pipe(Effect.provide(logger))
  })

  it.effect('handles ten batches at once, and receives the eleventh once one of them ends', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const release = yield* Deferred.make<void>()
      const consume = buildConsume((ping) =>
        ping === 'p1' ? Deferred.await(release) : Effect.never,
      )
      const batches = Arr.makeBy(11, (index) => [buildMessage(`p${index + 1}`)])
      // The loop never waits on the clock here, so it has gone as far as it can within these turns.
      const countReceives = Effect.yieldNow.pipe(
        Effect.repeat({ times: 200 }),
        Effect.andThen(Ref.get(asked)),
        Effect.map((calls) => Arr.countBy(calls, ({ action }) => action === 'receive')),
      )

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqsTest(batches, asked)),
        Effect.forkChild,
      )
      const held = yield* countReceives
      yield* Deferred.succeed(release, undefined)
      const released = yield* countReceives
      yield* Fiber.interrupt(polling)

      assert.deepStrictEqual({ held, released }, { held: 10, released: 11 })
    }),
  )

  it.effect('waits five seconds between receives that keep failing, never longer', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const countReceives = Ref.get(asked).pipe(Effect.map((calls) => calls.length))

      const polling = yield* QueuePoll.poll(
        queueUrl,
        buildConsume(() => Effect.void),
      ).pipe(Effect.provide(layerSqsTest(Arr.replicate('fail', 7), asked)), Effect.forkChild)
      // The waits below five seconds are 0.5, 1, 2 and 4, so the fifth receive fails at 7.5.
      yield* TestClock.adjust('12499 millis')
      const before = yield* countReceives
      yield* TestClock.adjust('1 millis')
      const after = yield* countReceives
      yield* Fiber.interrupt(polling)

      assert.deepStrictEqual({ after, before }, { after: 6, before: 5 })
    }),
  )

  it.effect("hands a message its consume reported failed back for the queue's own visibility", () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const consume = () => Effect.succeed({ batchItemFailures: [{ itemIdentifier: 'retried' }] })

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqsTest([[buildMessage('retried')]], asked)),
        Effect.forkChild,
      )
      yield* Effect.yieldNow.pipe(Effect.repeat({ times: 200 }))
      yield* Fiber.interrupt(polling)

      assert.deepStrictEqual(
        Arr.filter(yield* Ref.get(asked), ({ action }) => action === 'hide'),
        [
          {
            action: 'hide',
            ids: ['0'],
            receipts: ['receipt-retried'],
            url: queueUrl,
            visibility: 900,
          },
        ],
      )
    }),
  )

  it.effect('handles the next batch after a delete fails, logging its failure', () => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const handled = yield* Deferred.make<string>()
      const consume = buildConsume((ping) =>
        ping === 'undeletable' ? Effect.void : Deferred.succeed(handled, ping),
      )

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqsTest([[buildMessage('undeletable')], [buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      const ping = yield* Deferred.await(handled).pipe(Effect.raceFirst(Fiber.join(polling)))
      yield* Fiber.interrupt(polling)

      assert.strictEqual(ping, 'p1')
      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
        [{ level: 'Warn', message: 'The queue delivers the batch again' }],
      )
      assert.strictEqual(logs[0]?.error, deleteRefused)
    }).pipe(Effect.provide(logger))
  })

  it.effect('deletes the acknowledged messages when the hide of the failed ones fails', () => {
    const { logs, layer: logger } = recordLogs()
    return Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const consume = () => Effect.succeed({ batchItemFailures: [{ itemIdentifier: 'unhidable' }] })

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(
          layerSqsTest(
            [[buildMessage('unhidable'), buildMessage('p1'), buildMessage('p2')]],
            asked,
          ),
        ),
        Effect.forkChild,
      )
      yield* Effect.yieldNow.pipe(Effect.repeat({ times: 200 }))
      yield* Fiber.interrupt(polling)

      assert.deepStrictEqual(
        Arr.filter(yield* Ref.get(asked), ({ action }) => action === 'delete'),
        [
          {
            action: 'delete',
            ids: ['0', '1'],
            receipts: ['receipt-p1', 'receipt-p2'],
            url: queueUrl,
          },
        ],
      )
      assert.deepStrictEqual(
        Arr.map(logs, (line) => Struct.pick(line, ['level', 'message'])),
        [{ level: 'Warn', message: 'messages not hidden' }],
      )
      assert.strictEqual(logs[0]?.error, hideRefused)
    }).pipe(Effect.provide(logger))
  })

  it.effect('ends with the defect of a hide that dies, deleting nothing', () =>
    Effect.gen(function* () {
      const asked = yield* Ref.make<ReadonlyArray<Asked>>([])
      const consume = () => Effect.succeed({ batchItemFailures: [{ itemIdentifier: 'defective' }] })

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(layerSqsTest([[buildMessage('defective'), buildMessage('p1')]], asked)),
        Effect.forkChild,
      )
      yield* Effect.yieldNow.pipe(Effect.repeat({ times: 200 }))
      yield* Fiber.interrupt(polling)

      const exit = yield* Fiber.await(polling)
      assert.deepStrictEqual(
        Arr.filter(yield* Ref.get(asked), ({ action }) => action === 'delete'),
        [],
      )
      assert.deepStrictEqual(Exit.findDefect(exit), Result.succeed(hideDefect))
    }),
  )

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

      const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
        Effect.provide(
          layerSqsTest([[buildMessage('retried'), buildMessage('p1'), buildMessage('p2')]], asked),
        ),
        Effect.forkChild,
      )
      const calls = yield* Effect.yieldNow.pipe(
        Effect.andThen(Ref.get(asked)),
        Effect.repeat({ until: (calls) => Arr.some(calls, ({ action }) => action === 'delete') }),
      )
      yield* Fiber.interrupt(polling)

      assert.deepStrictEqual(
        Arr.filterMap(calls, (call) =>
          call.action === 'receive'
            ? Result.failVoid
            : Result.succeed(Struct.pick(call, ['action', 'ids'])),
        ),
        [
          { action: 'hide', ids: ['0'] },
          { action: 'delete', ids: ['0', '1'] },
        ],
      )
    }),
  )

  it.effect.each([
    { call: 'delete', logged: 'message not deleted', retried: [] },
    { call: "hide for the queue's visibility", logged: 'message not hidden', retried: ['refused'] },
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

        const polling = yield* QueuePoll.poll(queueUrl, consume).pipe(
          Effect.provide(layerSqsTest([[buildMessage('p1'), buildMessage('refused')]], asked)),
          Effect.forkChild,
        )
        yield* Effect.yieldNow.pipe(
          Effect.repeat({ until: () => Arr.isReadonlyArrayNonEmpty(logs) }),
        )
        yield* Fiber.interrupt(polling)

        assert.deepStrictEqual(logs, [
          {
            annotations: {
              code: 'ReceiptHandleIsInvalid',
              queueMessageId: 'refused',
              reason: 'receipt expired',
            },
            level: 'Warn',
            message: logged,
          },
        ])
      }).pipe(Effect.provide(logger))
    },
  )
})
