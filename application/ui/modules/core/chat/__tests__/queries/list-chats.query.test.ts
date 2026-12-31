import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { Spy } from 'effect/testing'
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
})
