import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Option, Schema } from 'effect'
import { TestQuery } from 'effect/ui/testing'

import { RunNotFoundError } from '@app-template/domain/chat'
import {
  assistantMessageAt,
  chatId,
  firstMessage,
  queuedRun,
  sureMessage,
} from '@app-template/domain/chat/testing'

import { answerDown, answerJson, scriptApi } from '#api-client/testing'
import { ListMessages } from '#chat/queries/list-messages.query'
import {
  answerRun,
  apiFirstMessageAt,
  apiMessagePage,
  apiSecondMessage,
  apiSureMessage,
  messagesPath,
  runPath,
  secondMessage,
} from '#chat/testing'

const answerReplied = answerJson(apiMessagePage([apiSureMessage, apiFirstMessageAt('completed')]))
const answerAskedAgain = answerJson(
  apiMessagePage([apiSecondMessage, apiSureMessage], firstMessage.id),
)

const answerRunGone = answerJson(
  Schema.encodeSync(RunNotFoundError)(new RunNotFoundError({ id: queuedRun.id })),
  404,
)

const reads = `GET ${messagesPath}`
const runRead = `GET ${runPath}`

const { id: thirdId } = assistantMessageAt(2, 'Porto too.')
const { id: fourthId } = assistantMessageAt(3, 'Porto too.')
const apiThirdQuestion = { ...apiSecondMessage, id: thirdId }
const apiSecondFailed = { ...apiSecondMessage, run: apiFirstMessageAt('failed').run }

const first = { id: firstMessage.id, status: 'completed' }
const sure = { id: sureMessage.id, status: 'completed' }
const second = { id: secondMessage.id, status: 'queued' }
const third = { id: thirdId, status: 'completed' }
const thirdAsked = { id: thirdId, status: 'queued' }
const fourth = { id: fourthId, status: 'completed' }

describe('ListMessages', () => {
  it.effect.each([
    {
      expected: { items: [sure, first], nextCursor: Option.none() },
      held: [answerJson(apiMessagePage([apiFirstMessageAt('queued')]))],
      name: 'reads again the messages it held',
      newest: answerReplied,
    },
    {
      expected: { items: [second, sure, first], nextCursor: Option.none() },
      held: [answerReplied],
      name: 'keeps a message that new ones moved out of the page',
      newest: answerAskedAgain,
    },
    {
      expected: { items: [second, sure, first], nextCursor: Option.none() },
      held: [answerReplied, answerDown],
      name: 'keeps it after a read that failed',
      newest: answerAskedAgain,
    },
    {
      expected: { items: [second, sure], nextCursor: Option.some(firstMessage.id) },
      held: [answerJson(apiMessagePage([apiFirstMessageAt('completed')]))],
      name: 'starts anew where the page ends at the newest message it held',
      newest: answerAskedAgain,
    },
    {
      // As after an ask over an old read: `sureMessage` came unread between the two held.
      expected: { items: [third, second], nextCursor: Option.some(sureMessage.id) },
      held: [answerJson(apiMessagePage([apiSecondMessage, apiFirstMessageAt('completed')]))],
      name: 'starts anew over a gap under the newest message it held',
      newest: answerJson(
        apiMessagePage([{ ...apiSureMessage, id: thirdId }, apiSecondMessage], sureMessage.id),
      ),
    },
    {
      // As after two asks over an old read: others came unread between `secondMessage` and it.
      expected: { items: [fourth, thirdAsked], nextCursor: Option.some(secondMessage.id) },
      held: [
        answerJson(
          apiMessagePage([
            apiThirdQuestion,
            apiSecondFailed,
            apiSureMessage,
            apiFirstMessageAt('completed'),
          ]),
        ),
      ],
      name: 'starts anew over a gap under an older question no reply stands over',
      newest: answerJson(
        apiMessagePage([{ ...apiSureMessage, id: fourthId }, apiThirdQuestion], secondMessage.id),
      ),
    },
    {
      // Kept as held, the question under the page would wait for its reply for ever.
      expected: { items: [third, sure], nextCursor: Option.some(firstMessage.id) },
      held: [answerJson(apiMessagePage([apiSureMessage, apiFirstMessageAt('queued')]))],
      name: 'starts anew where it would keep a Run that was active',
      newest: answerJson(
        apiMessagePage([{ ...apiSureMessage, id: thirdId }, apiSureMessage], firstMessage.id),
      ),
    },
  ])('$name', ({ expected, held, newest }) => {
    const { layer } = scriptApi({ [reads]: [...held, newest] })
    return Effect.gen(function* () {
      yield* Effect.forEach(held, () => Effect.exit(ListMessages.get({ chatId })), {
        concurrency: 1,
      })

      const { items, nextCursor } = yield* ListMessages.get({ chatId })

      assert.deepStrictEqual(
        { items: Arr.map(items, ({ id, run }) => ({ id, status: run.status })), nextCursor },
        expected,
      )
    }).pipe(
      Effect.provide(
        ListMessages.layer.pipe(Layer.provide(layer), Layer.provideMerge(TestQuery.layer())),
      ),
    )
  })

  it.effect.each([
    {
      calls: [reads, reads],
      count: 2,
      held: 'queued',
      name: 'the messages for a queued Run',
      run: [],
    },
    {
      calls: [reads, runRead],
      count: 1,
      held: 'started',
      name: 'a started Run alone while it is active',
      run: [answerRun('started')],
    },
    {
      calls: [reads, runRead, reads],
      count: 2,
      held: 'started',
      name: 'the messages once a started Run has ended',
      run: [answerRun('cancelled')],
    },
    {
      calls: [reads, runRead, reads],
      count: 2,
      held: 'started',
      name: 'the messages where a started Run is gone',
      run: [answerRunGone],
    },
  ] as const)('reads $name', ({ calls, count, held, run }) => {
    const api = scriptApi({
      [reads]: [answerJson(apiMessagePage([apiFirstMessageAt(held)])), answerReplied],
      [runRead]: run,
    })
    return Effect.gen(function* () {
      yield* ListMessages.get({ chatId })

      const { items } = yield* ListMessages.get({ chatId })

      assert.deepStrictEqual(yield* api.calls, [...calls])
      assert.lengthOf(items, count)
    }).pipe(
      Effect.provide(
        ListMessages.layer.pipe(Layer.provide(api.layer), Layer.provideMerge(TestQuery.layer())),
      ),
    )
  })
})
