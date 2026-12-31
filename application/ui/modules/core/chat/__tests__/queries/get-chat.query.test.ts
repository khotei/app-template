import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Stream } from 'effect'
import { TestClock } from 'effect/testing'
import { TestQuery } from 'effect/ui/testing'

import { IdentityUnknownError } from '#api-client'
import { invalidError, otherShapeError, unreachedError } from '#api-client/testing'
import type { UiChat } from '#chat/domain/chat/chat.model'
import { ChatRepository, type GetChatError } from '#chat/infra/chat.repository'
import { GetChat } from '#chat/queries/get-chat.query'
import { chatId, chatNotFoundError, titledChatAt } from '#chat/testing'

/** The query watched over `get`, for the case's life. */
const watchChat = Effect.andThen(
  GetChat.changes({ chatId }).pipe(Stream.runDrain, Effect.forkScoped),
  TestClock.adjust(0),
)

const layerGetChatTest = (get: ChatRepository['Service']['get']) =>
  GetChat.layerNoDeps.pipe(
    Layer.provide(Layer.mock(ChatRepository, { get })),
    Layer.provideMerge(TestQuery.layer()),
  )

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
})
