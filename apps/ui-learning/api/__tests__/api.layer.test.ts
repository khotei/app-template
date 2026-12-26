import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Fiber, Layer } from 'effect'
import { TestClock } from 'effect/testing'

import { ApiClient } from '#ui-learning/api/api.client'
import { PageHttpClientLayer } from '#ui-learning/api/api.layer'

const ApiTest = ApiClient.layer.pipe(Layer.provide(PageHttpClientLayer))

describe('PageHttpClientLayer', () => {
  it.effect.each([
    { name: 'every chat for an empty title', titles: ['Models', 'Commands', 'Layers'], wanted: '' },
    { name: 'a chat by a part of its title', titles: ['Layers'], wanted: 'aye' },
    { name: 'a chat by its title in another case', titles: ['Layers'], wanted: 'LAY' },
  ])('finds $name', ({ titles, wanted }) =>
    Effect.gen(function* () {
      const { chats } = yield* ApiClient

      const search = yield* Effect.forkChild(chats.search({ query: { title: wanted } }))
      yield* TestClock.adjust('400 millis')
      const found = yield* Fiber.join(search)

      assert.deepStrictEqual(
        Arr.map(found, (chat) => chat.title),
        titles,
      )
    }).pipe(Effect.provide(ApiTest)),
  )
})
