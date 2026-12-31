import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Layer, Option, Schema } from 'effect'
import { AsyncResult } from 'effect/reactivity'
import { Spy } from 'effect/testing'
import { TestQuery } from 'effect/ui/testing'

import { MessageId, RunNotFoundError } from '@app-template/domain/chat'
import {
  assistantMessageAt,
  chatId,
  firstMessage,
  queuedRun,
  sureMessage,
} from '@app-template/domain/chat/testing'

import { answerDown, answerJson, type ApiAnswer, scriptApi } from '#api-client/testing'
import { ListMessages } from '#chat/queries/list-messages.query'
import {
  answerRun,
  apiFirstMessageAt,
  apiMessagePage,
  apiSecondMessage,
  apiSureMessage,
  messagesRead,
  runRead,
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

const { id: thirdId } = assistantMessageAt(2, 'Porto too.')

const first = { id: firstMessage.id, status: 'completed' }
const sure = { id: sureMessage.id, status: 'completed' }
const second = { id: secondMessage.id, status: 'queued' }
const third = { id: thirdId, status: 'completed' }

const idAt = (n: number) => MessageId.make(`0192d4e0-7b3a-7c00-8000-${String(n).padStart(12, '0')}`)
const idsDown = (top: number, last: number) => Arr.reverse(Arr.map(Arr.range(last, top), idAt))
const questionAt = (n: number) => ({ ...apiFirstMessageAt('completed'), id: idAt(n) })

/** Messages of a long chat, the odd ones asked and the even ones replies. */
const messagesDown = (top: number, last: number) =>
  Arr.reverse(
    Arr.map(Arr.range(last, top), (n) =>
      n % 2 === 0 ? { ...apiSureMessage, id: idAt(n) } : questionAt(n),
    ),
  )
const pageDown = (top: number, last: number) =>
  apiMessagePage(messagesDown(top, last), idAt(last - 1))

describe('ListMessages', () => {
  it.effect.each([
    {
      expected: [sure, first],
      held: [answerJson(apiMessagePage([apiFirstMessageAt('queued')]))],
      name: 'reads again the messages it held',
      newest: [answerReplied],
    },
    {
      expected: [second, sure, first],
      held: [answerReplied],
      name: 'keeps a message that new ones moved out of the page',
      newest: [answerAskedAgain],
    },
    {
      expected: [second, sure, first],
      held: [answerReplied, answerDown],
      name: 'keeps it after a read that failed',
      newest: [answerAskedAgain],
    },
    {
      // Kept as held, the question under the page would wait for its reply for ever.
      expected: [third, sure, first],
      held: [answerJson(apiMessagePage([apiSureMessage, apiFirstMessageAt('queued')]))],
      name: 'reads on to a message whose Run was active',
      newest: [
        answerJson(
          apiMessagePage([{ ...apiSureMessage, id: thirdId }, apiSureMessage], firstMessage.id),
        ),
        answerJson(apiMessagePage([apiFirstMessageAt('completed')])),
      ],
    },
  ])('$name', ({ expected, held, newest }) => {
    const { layer } = scriptApi({ [messagesRead]: [...held, ...newest] })
    return Effect.gen(function* () {
      yield* Effect.forEach(held, () => Effect.exit(ListMessages.get({ chatId })), {
        concurrency: 1,
      })

      const { items, nextCursor } = yield* ListMessages.get({ chatId })

      assert.deepStrictEqual(
        Arr.map(items, ({ id, run }) => ({ id, status: run.status })),
        expected,
      )
      assert.isTrue(Option.isNone(nextCursor))
    }).pipe(
      Effect.provide(
        ListMessages.layer.pipe(Layer.provide(layer), Layer.provideMerge(TestQuery.layer())),
      ),
    )
  })

  it.effect.each([
    {
      calls: [messagesRead, messagesRead],
      count: 2,
      held: 'queued',
      name: 'the messages for a queued Run',
      run: [],
    },
    {
      calls: [messagesRead, runRead],
      count: 1,
      held: 'started',
      name: 'a started Run alone while it is active',
      run: [answerRun('started')],
    },
    {
      calls: [messagesRead, runRead, messagesRead],
      count: 2,
      held: 'started',
      name: 'the messages once a started Run has ended',
      run: [answerRun('cancelled')],
    },
    {
      calls: [messagesRead, runRead, messagesRead],
      count: 2,
      held: 'started',
      name: 'the messages where a started Run is gone',
      run: [answerRunGone],
    },
  ] as const)('reads $name', ({ calls, count, held, run }) => {
    const api = scriptApi({
      [messagesRead]: [answerJson(apiMessagePage([apiFirstMessageAt(held)])), answerReplied],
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

  it.effect.each([
    {
      cursors: [null],
      held: pageDown(70, 41),
      last: 41,
      name: 'one page where it ends under a held reply',
      pages: [pageDown(99, 70)],
      top: 99,
    },
    {
      cursors: [null, idAt(70)],
      held: pageDown(70, 41),
      last: 41,
      name: 'no page more once it reached the oldest message held',
      pages: [pageDown(100, 71), pageDown(70, 41)],
      top: 100,
    },
    {
      cursors: [null, idAt(80)],
      held: pageDown(70, 41),
      last: 41,
      name: 'on through the messages missed',
      pages: [pageDown(110, 81), pageDown(80, 51)],
      top: 110,
    },
    {
      // As after two asks over an old read: 71 to 78 came unread under the first of them.
      cursors: [null, idAt(79)],
      held: apiMessagePage([questionAt(80), questionAt(79), ...messagesDown(70, 41)], idAt(40)),
      last: 41,
      name: 'on under a held question no reply stands over',
      pages: [
        apiMessagePage([...messagesDown(109, 81), questionAt(80)], idAt(79)),
        pageDown(79, 50),
      ],
      top: 109,
    },
    {
      cursors: [null, idAt(189), idAt(159), idAt(129), idAt(99)],
      held: pageDown(70, 41),
      last: 41,
      name: 'five pages down to the held messages',
      pages: [
        pageDown(219, 190),
        pageDown(189, 160),
        pageDown(159, 130),
        pageDown(129, 100),
        pageDown(99, 70),
      ],
      top: 219,
    },
    {
      cursors: [null, idAt(190), idAt(160), idAt(130), idAt(100)],
      held: pageDown(70, 41),
      last: 71,
      name: 'five pages and no more, which then stand alone',
      pages: [
        pageDown(220, 191),
        pageDown(190, 161),
        pageDown(160, 131),
        pageDown(130, 101),
        pageDown(100, 71),
      ],
      top: 220,
    },
  ])('reads $name', ({ cursors, held, last, pages, top }) => {
    const readFrom = Spy.make((_cursor: string | null) => {})
    const answerPage =
      (page: ReturnType<typeof apiMessagePage>): ApiAnswer =>
      (request) => {
        readFrom(new URL(request.url).searchParams.get('cursor'))
        return answerJson(page)(request)
      }
    const { layer } = scriptApi({
      [messagesRead]: [answerJson(held), ...Arr.map(pages, answerPage)],
    })
    return Effect.gen(function* () {
      yield* ListMessages.get({ chatId })

      const { items, nextCursor } = yield* ListMessages.get({ chatId })

      assert.deepStrictEqual(
        { ids: Arr.map(items, ({ id }) => id), nextCursor },
        { ids: idsDown(top, last), nextCursor: Option.some(idAt(last - 1)) },
      )
      assert.deepStrictEqual(
        Arr.map(Spy.args(readFrom), ([cursor]) => cursor),
        cursors,
      )
    }).pipe(
      Effect.provide(
        ListMessages.layer.pipe(Layer.provide(layer), Layer.provideMerge(TestQuery.layer())),
      ),
    )
  })

  it.effect.prop(
    'reads down with no gap, whatever was missed under and over the questions it held',
    {
      asked: Schema.Int.check(Schema.isBetween({ maximum: 3, minimum: 0 })),
      later: Schema.Int.check(Schema.isBetween({ maximum: 60, minimum: 0 })),
      missed: Schema.Int.check(Schema.isBetween({ maximum: 160, minimum: 0 })),
    },
    ({ asked, later, missed }) => {
      const lastAsked = 70 + missed + asked
      const top = lastAsked + later
      const questions = Arr.map(Arr.take(idsDown(lastAsked, 1), asked), (id) => ({
        ...questionAt(1),
        id,
      }))
      const held = apiMessagePage([...questions, ...messagesDown(70, 41)], idAt(40))
      const pages = Arr.map(Arr.take(Arr.chunksOf(messagesDown(top, 1), 30), 5), (page) => {
        const { id } = Arr.lastNonEmpty(page)
        const next = Arr.findFirst(idsDown(top, 1), (other) => other < id)
        return answerJson(apiMessagePage(page, Option.getOrNull(next)))
      })
      const { layer } = scriptApi({ [messagesRead]: [answerJson(held), ...pages] })
      return Effect.gen(function* () {
        yield* ListMessages.get({ chatId })

        const { items, nextCursor } = yield* ListMessages.get({ chatId })

        const ids = Arr.map(items, ({ id }) => id)
        const rest = Option.match(nextCursor, {
          onNone: () => [],
          onSome: (cursor) => Arr.dropWhile(idsDown(top, 1), (id) => id !== cursor),
        })
        assert.deepStrictEqual([...ids, ...rest], idsDown(top, 1))
      }).pipe(
        Effect.provide(
          ListMessages.layer.pipe(Layer.provide(layer), Layer.provideMerge(TestQuery.layer())),
        ),
      )
    },
  )

  it.effect('keeps what it held where a page under the newest one fails, then starts anew', () => {
    const { layer } = scriptApi({
      [messagesRead]: [
        answerJson(pageDown(70, 41)),
        answerJson(pageDown(110, 81)),
        answerDown,
        answerJson(pageDown(110, 81)),
        answerJson(pageDown(80, 51)),
      ],
    })
    return Effect.gen(function* () {
      const held = yield* ListMessages.get({ chatId })

      const failed = yield* Effect.exit(ListMessages.get({ chatId }))

      assert.isTrue(Exit.isFailure(failed))
      const kept = yield* ListMessages.peek({ chatId })
      assert.deepStrictEqual(AsyncResult.value(kept), Option.some(held))
      const { items } = yield* ListMessages.get({ chatId })
      assert.deepStrictEqual(
        Arr.map(items, ({ id }) => id),
        idsDown(110, 41),
      )
    }).pipe(
      Effect.provide(
        ListMessages.layer.pipe(Layer.provide(layer), Layer.provideMerge(TestQuery.layer())),
      ),
    )
  })
})
