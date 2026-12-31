import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Stream } from 'effect'
import { Spy, TestClock } from 'effect/testing'
import { TestQuery } from 'effect/ui/testing'

import { ChatRepository } from '#chat/infra/chat.repository'
import { ListChats } from '#chat/queries/list-chats.query'
import { olderChat, olderChatPage, titledChat, titledChatPage } from '#chat/testing'

const layerListChatsTest = (list: ChatRepository['Service']['list']) =>
  ListChats.layerNoDeps.pipe(
    Layer.provide(Layer.mock(ChatRepository, { list })),
    Layer.provideMerge(TestQuery.layer()),
  )

describe('ListChats', () => {
  it.effect('reads the page after the last by its cursor, until one names none', () => {
    const list = Spy.effect(({ cursor }: Parameters<ChatRepository['Service']['list']>[0]) =>
      Effect.succeed(cursor === undefined ? titledChatPage : olderChatPage),
    )
    return Effect.gen(function* () {
      yield* ListChats.get({})

      const { hasMore, pages } = yield* ListChats.loadMore({})

      assert.isFalse(hasMore)
      assert.deepStrictEqual(ListChats.items(pages), [titledChat, olderChat])
      assert.deepStrictEqual(
        Spy.runs(list).map(({ args }) => args),
        [[{}], [{ cursor: olderChat.id }]],
      )
    }).pipe(Effect.provide(layerListChatsTest(list)))
  })

  it.effect.each([
    { reads: 1, wait: 59_999 },
    { reads: 2, wait: 60_000 },
  ])('is read $reads time(s) by a tab shown again $wait ms after its read', ({ reads, wait }) => {
    const list = Spy.effect((_: unknown) => Effect.succeed(olderChatPage))
    return Effect.gen(function* () {
      yield* ListChats.changes({}).pipe(Stream.runDrain, Effect.forkScoped)
      yield* TestClock.adjust(0)
      yield* TestQuery.setVisible(false)
      yield* TestClock.adjust(wait)

      yield* TestQuery.setVisible(true)
      yield* TestClock.adjust(0)

      assert.lengthOf(Spy.runs(list), reads)
    }).pipe(Effect.provide(layerListChatsTest(list)))
  })
})
