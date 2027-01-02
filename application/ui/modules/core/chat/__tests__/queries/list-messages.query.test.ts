import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Option } from 'effect'
import { TestQuery } from 'effect/ui/testing'

import {
  assistantMessageAt,
  chatId,
  firstMessage,
  sureMessage,
} from '@app-template/domain/chat/testing'

import { answerDown, answerJson, scriptApi } from '#api-client/testing'
import { ListMessages } from '#chat/queries/list-messages.query'
import {
  apiFirstMessageAt,
  apiMessagePage,
  apiSecondMessage,
  apiSureMessage,
  messagesPath,
  secondMessage,
} from '#chat/testing'

const answerReplied = answerJson(apiMessagePage([apiSureMessage, apiFirstMessageAt('completed')]))
const answerAskedAgain = answerJson(
  apiMessagePage([apiSecondMessage, apiSureMessage], firstMessage.id),
)

/** The reply to `secondMessage`. */
const { id: thirdId } = assistantMessageAt(2, 'Porto too.')

const first = { id: firstMessage.id, status: 'completed' }
const sure = { id: sureMessage.id, status: 'completed' }
const second = { id: secondMessage.id, status: 'queued' }
const third = { id: thirdId, status: 'completed' }

describe('ListMessages', () => {
  it.effect.each([
    {
      expected: { items: [sure, first], nextCursor: Option.none() },
      held: [answerJson(apiMessagePage([apiFirstMessageAt('started')]))],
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
      // Its cursor names the held question, yet kept as held that would wait for its reply for ever.
      expected: { items: [second, sure], nextCursor: Option.some(firstMessage.id) },
      held: [answerJson(apiMessagePage([apiFirstMessageAt('started')]))],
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
  ])('$name', ({ expected, held, newest }) => {
    const { layer } = scriptApi({ [`GET ${messagesPath}`]: [...held, newest] })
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
})
