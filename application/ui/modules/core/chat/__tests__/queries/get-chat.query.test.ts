import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Stream } from 'effect'
import { Spy, TestClock } from 'effect/testing'
import { TestHost, TestQuery } from 'effect/ui/testing'

import type { RunStatus } from '@app-template/domain/chat'

import { IdentityUnknownError } from '#api-client'
import { invalidError, otherShapeError, unreachedError } from '#api-client/testing'
import type { UiChat, UiChatPage } from '#chat/domain/chat/chat.model'
import { ChatRepository, type GetChatError } from '#chat/infra/chat.repository'
import { GetChat } from '#chat/queries/get-chat.query'
import { chatCreatedAt, chatId, chatNotFoundError, titledChatAt } from '#chat/testing'
import {
  ChatsScreen,
  ChatsScreenMessage,
  layerChatsScreenTest,
} from '#testing/chat/chats-screen.test-util'

/** The query watched over `get`, for the case's life. */
const watchChat = Effect.andThen(
  GetChat.changes({ after: chatCreatedAt, chatId }).pipe(Stream.runDrain, Effect.forkScoped),
  TestClock.adjust(0),
)

const layerGetChatTest = (get: ChatRepository['Service']['get']) =>
  GetChat.layerNoDeps.pipe(
    Layer.provide(Layer.mock(ChatRepository, { get })),
    Layer.provideMerge(TestQuery.layer()),
  )

/** The chat as an api answers it now, its newest Run `status`. */
const readChatAt = (status: RunStatus): Effect.Effect<UiChat> =>
  Effect.map(DateTime.now, (readAt) => ({ ...titledChatAt(status), readAt }))

/** A page that holds that chat alone. */
const readPageAt = (status: RunStatus): Effect.Effect<UiChatPage> =>
  Effect.map(readChatAt(status), (chat) => ({ items: [chat], nextCursor: Option.none() }))

/** A scripted sequence: each call takes the next of `answers`, the last one again once all are. */
const script = <A>(answers: Arr.NonEmptyReadonlyArray<Effect.Effect<A>>) => {
  const rest = [...answers]
  return Spy.effect((_: unknown) => rest.shift() ?? Arr.lastNonEmpty(answers))
}

describe('GetChat', () => {
  it.effect.each<{
    readonly answer: Effect.Effect<UiChat, GetChatError>
    readonly name: string
    readonly wait: number
  }>([
    { answer: Effect.succeed(titledChatAt('started')), name: 'a reply to come', wait: 2000 },
    { answer: Effect.fail(unreachedError), name: 'an api not reached', wait: 10_000 },
    { answer: Effect.fail(invalidError), name: 'a refused request', wait: 10_000 },
    { answer: Effect.fail(otherShapeError), name: 'another shape', wait: 10_000 },
  ])('is read again $wait ms after a read that ended in $name', ({ answer, wait }) =>
    Effect.gen(function* () {
      yield* watchChat

      yield* TestClock.adjust(wait - 1)
      const before = yield* TestQuery.fetches
      yield* TestClock.adjust(1)

      const after = yield* TestQuery.fetches
      assert.deepStrictEqual(
        { after: after.length, before: before.length },
        { after: 2, before: 1 },
      )
    }).pipe(Effect.provide(layerGetChatTest(() => answer))),
  )

  it.effect.each<{ readonly answer: Effect.Effect<UiChat, GetChatError>; readonly name: string }>([
    { answer: Effect.succeed(titledChatAt('completed')), name: 'a chat with nothing to come' },
    { answer: Effect.fail(chatNotFoundError), name: 'a chat not found' },
    { answer: Effect.fail(new IdentityUnknownError()), name: 'a user unknown' },
  ])('is read no more after a read that ended in $name', ({ answer }) =>
    Effect.gen(function* () {
      yield* watchChat

      yield* TestClock.adjust('1 minute')

      assert.strictEqual((yield* TestQuery.fetches).length, 1)
    }).pipe(Effect.provide(layerGetChatTest(() => answer))),
  )

  it.effect(
    'ends a row on its own later word, where its page landed late with an older one',
    () => {
      const get = script([readChatAt('started'), readChatAt('completed')])
      const list = script([
        readPageAt('started'),
        readPageAt('started').pipe(Effect.delay('3 seconds')),
      ])
      return Effect.gen(function* () {
        const screen = yield* TestHost.mount(ChatsScreen, {})
        yield* TestHost.settle
        yield* TestClock.adjust('1 second')
        screen.send(ChatsScreenMessage.ClickedCreate())
        yield* TestHost.settle
        yield* TestClock.adjust('1 second')
        const before = { reads: Spy.runs(get).length, reply: screen.text() }

        yield* TestClock.adjust('1 minute')

        const after = { reads: Spy.runs(get).length, reply: screen.text() }
        assert.deepStrictEqual(
          { after, before },
          { after: { reads: 3, reply: 'none' }, before: { reads: 2, reply: 'none' } },
        )
      }).pipe(
        Effect.provide(layerChatsScreenTest({ create: () => Effect.succeed(chatId), get, list })),
      )
    },
  )

  it.effect('follows a chat again whose page tells of an ask made elsewhere, to its end', () => {
    const get = script([readChatAt('completed'), readChatAt('started'), readChatAt('completed')])
    const list = script([readPageAt('started'), readPageAt('queued')])
    return Effect.gen(function* () {
      const screen = yield* TestHost.mount(ChatsScreen, {})
      yield* TestHost.settle
      yield* TestClock.adjust('1 minute')
      const ended = screen.text()

      screen.send(ChatsScreenMessage.ClickedCreate())
      yield* TestHost.settle
      const asked = screen.text()
      yield* TestClock.adjust('2 seconds')

      assert.deepStrictEqual(
        { asked, ended, last: screen.text(), reads: Spy.runs(get).length },
        { asked: 'replying', ended: 'none', last: 'none', reads: 3 },
      )
    }).pipe(
      Effect.provide(layerChatsScreenTest({ create: () => Effect.succeed(chatId), get, list })),
    )
  })
})
