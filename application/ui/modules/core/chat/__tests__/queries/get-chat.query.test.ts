import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Stream } from 'effect'
import { TestClock } from 'effect/testing'
import { TestHost, TestQuery } from 'effect/ui/testing'

import type { RunStatus } from '@app-template/domain/chat'
import { chatId } from '@app-template/domain/chat/testing'

import { IdentityUnknownError } from '#api-client'
import { answerJson, invalidError, scriptApi, unreachedError } from '#api-client/testing'
import { GetChat } from '#chat/queries/get-chat.query'
import {
  apiChat,
  apiTitledChatAt,
  chatNotFoundError,
  titledChat,
  titledChatAt,
} from '#chat/testing'
import {
  ChatsScreen,
  ChatsScreenMessage,
  layerChatsScreenTest,
} from '#testing/chat/chats-screen.test-util'

const chatCall = `GET /chats/${chatId}`

const answerChatAt = (status: RunStatus) => answerJson(apiTitledChatAt(status))

/** A page that holds that chat alone. */
const answerPageAt = (status: RunStatus) =>
  answerJson({ items: [apiTitledChatAt(status)], nextCursor: null })

type ChatRead = typeof GetChat.success.Type

/** The query watched for the case's life. */
const watchChat = Effect.andThen(
  GetChat.changes({ after: titledChat.createdAt, chatId }).pipe(Stream.runDrain, Effect.forkScoped),
  TestClock.adjust(0),
)

const wait = (millis: number) => Effect.andThen(TestClock.adjust(millis), TestHost.settle)

const layerGetChatTest = (read: Effect.Effect<ChatRead, typeof GetChat.error.Type>) =>
  GetChat.toLayer(Effect.succeed(() => read)).pipe(Layer.provideMerge(TestQuery.layer()))

describe('GetChat', () => {
  it.effect.each<{
    readonly name: string
    readonly next: number
    readonly read: Effect.Effect<ChatRead, typeof GetChat.error.Type>
  }>([
    { name: 'a reply to come', next: 2000, read: Effect.succeed(titledChatAt('started')) },
    { name: 'an api not reached', next: 10_000, read: Effect.fail(unreachedError) },
    { name: 'a refused request', next: 10_000, read: Effect.fail(invalidError) },
  ])('is read again $next ms after a read that ended in $name', ({ next, read }) =>
    Effect.gen(function* () {
      yield* watchChat

      yield* TestClock.adjust(next - 1)
      const before = yield* TestQuery.fetches
      yield* TestClock.adjust(1)

      const after = yield* TestQuery.fetches
      assert.deepStrictEqual(
        { after: after.length, before: before.length },
        { after: 2, before: 1 },
      )
    }).pipe(Effect.provide(layerGetChatTest(read))),
  )

  it.effect.each<{
    readonly name: string
    readonly read: Effect.Effect<ChatRead, typeof GetChat.error.Type>
  }>([
    { name: 'a chat with nothing to come', read: Effect.succeed(titledChatAt('completed')) },
    { name: 'a chat not found', read: Effect.fail(chatNotFoundError) },
    { name: 'a user unknown', read: Effect.fail(new IdentityUnknownError()) },
  ])('is read no more after a read that ended in $name', ({ read }) =>
    Effect.gen(function* () {
      yield* watchChat

      yield* TestClock.adjust('1 minute')

      assert.lengthOf(yield* TestQuery.fetches, 1)
    }).pipe(Effect.provide(layerGetChatTest(read))),
  )

  it.effect(
    'ends a row on its own later word, where its page landed late with an older one',
    () => {
      const landed = Promise.withResolvers<void>()
      const { calls, layer } = scriptApi({
        'GET /chats': [
          answerPageAt('started'),
          (request) => landed.promise.then(() => answerPageAt('started')(request)),
        ],
        'POST /chats': [answerJson(apiChat, 201)],
        [chatCall]: [answerChatAt('started'), answerChatAt('completed'), answerChatAt('completed')],
      })
      const countReads = Effect.map(
        calls,
        Arr.countBy((call) => call === chatCall),
      )
      return Effect.gen(function* () {
        const screen = yield* TestHost.mount(ChatsScreen, {})
        yield* TestHost.settle
        yield* wait(1000)
        screen.send(ChatsScreenMessage.ClickedCreate())
        yield* TestHost.settle
        yield* wait(1000)
        const before = { reads: yield* countReads, reply: screen.text() }

        landed.resolve()
        yield* TestHost.settle
        yield* wait(60_000)

        const after = { reads: yield* countReads, reply: screen.text() }
        assert.deepStrictEqual(
          { after, before },
          { after: { reads: 3, reply: 'none' }, before: { reads: 2, reply: 'none' } },
        )
      }).pipe(Effect.provide(layerChatsScreenTest(layer)))
    },
  )

  it.effect('follows a chat again whose page tells of an ask made elsewhere, to its end', () => {
    const { layer } = scriptApi({
      'GET /chats': [answerPageAt('started'), answerPageAt('queued')],
      'POST /chats': [answerJson(apiChat, 201)],
      [chatCall]: [answerChatAt('completed'), answerChatAt('started'), answerChatAt('completed')],
    })
    return Effect.gen(function* () {
      const screen = yield* TestHost.mount(ChatsScreen, {})
      yield* TestHost.settle
      yield* wait(60_000)
      const ended = screen.text()

      screen.send(ChatsScreenMessage.ClickedCreate())
      yield* TestHost.settle
      const asked = screen.text()
      yield* wait(2000)

      assert.deepStrictEqual(
        { asked, ended, last: screen.text() },
        { asked: 'replying', ended: 'none', last: 'none' },
      )
    }).pipe(Effect.provide(layerChatsScreenTest(layer)))
  })
})
