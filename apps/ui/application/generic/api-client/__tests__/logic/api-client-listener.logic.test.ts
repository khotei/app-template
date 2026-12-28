import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'
import { Story } from 'effect/ui/testing'

import { ApiClientListener } from '#api-client/logic/api-client-listener.logic'

const list = { method: 'GET', url: 'http://api.test/chats' }
const create = { method: 'POST', url: 'http://api.test/chats' }

describe('ApiClientListener', () => {
  it.effect('holds each lost request once, told apart by method and address', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ApiClientListener, {})

      story
        .send({ _tag: 'LostRequest', request: list })
        .send({ _tag: 'LostRequest', request: create })
        .send({ _tag: 'LostRequest', request: list })

      assert.deepStrictEqual(story.model.lost, [list, create])
    }),
  )

  it.effect('drops an answered request alone', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ApiClientListener, {})
      story
        .send({ _tag: 'LostRequest', request: list })
        .send({ _tag: 'LostRequest', request: create })

      story.send({ _tag: 'AnsweredRequest', request: list })

      assert.deepStrictEqual(story.model.lost, [create])
    }),
  )

  it.effect('holds a request lost again after the list was cleared', () =>
    Effect.gen(function* () {
      const story = yield* Story.make(ApiClientListener, {})
      story.send({ _tag: 'LostRequest', request: list })

      story.send({ _tag: 'RequestedClear' })
      assert.deepStrictEqual(story.model.lost, [])
      story.send({ _tag: 'LostRequest', request: list })

      assert.deepStrictEqual(story.model.lost, [list])
    }),
  )
})
