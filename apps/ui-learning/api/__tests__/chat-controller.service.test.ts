import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect } from 'effect'

import { ChatController } from '#ui-learning/api/chat-controller.service'

describe('ChatController', () => {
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
