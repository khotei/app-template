import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Option } from 'effect'
import { TestClock } from 'effect/testing'

import { ChatController } from '#ui-learning/api/chat-controller.service'

describe('ChatController', () => {
  describe('ask', () => {
    it.effect('has the reply to an ask 3 seconds later, and not before', () =>
      Effect.gen(function* () {
        const chats = yield* ChatController

        yield* chats.ask('c1', 'Hi')
        yield* TestClock.adjust('2999 millis')
        const before = yield* chats.getOne('c1')
        yield* TestClock.adjust('1 millis')
        const after = yield* chats.getOne('c1')

        assert.deepStrictEqual(
          Arr.last(before.runs),
          Option.some({ ask: 'Hi', reply: Option.none() }),
        )
        assert.deepStrictEqual(
          Arr.last(after.runs),
          Option.some({ ask: 'Hi', reply: Option.some('A reply to "Hi"') }),
        )
      }).pipe(Effect.provide(ChatController.layer)),
    )
  })

  describe('list', () => {
    it.effect.each([
      {
        name: 'every chat for an empty title',
        title: '',
        titles: ['Models', 'Commands', 'Layers'],
      },
      { name: 'a chat by a part of its title', title: 'aye', titles: ['Layers'] },
      { name: 'a chat by its title in another case', title: 'LAY', titles: ['Layers'] },
    ])('finds $name', ({ title, titles }) =>
      Effect.gen(function* () {
        const chats = yield* ChatController

        const found = yield* chats.list({ title })

        assert.deepStrictEqual(
          Arr.map(found, (chat) => chat.title),
          titles,
        )
      }).pipe(Effect.provide(ChatController.layer)),
    )
  })
})
