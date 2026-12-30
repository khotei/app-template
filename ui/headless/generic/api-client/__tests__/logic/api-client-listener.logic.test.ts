import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Schema } from 'effect'
import { Component, View } from 'effect/ui'
import { Story, TestHost } from 'effect/ui/testing'

import { ApiClientEvent, ApiClientEvents } from '@app-template/ui-kernel/api-client'
import { apiUrl } from '@app-template/ui-kernel/api-client/testing'

import { ApiClientListener } from '#api-client/logic/api-client-listener.logic'

const list = { method: 'GET', url: `${apiUrl}/chats` }
const create = { method: 'POST', url: `${apiUrl}/chats` }

/** Draws the requests the listener holds, as an interface under it reads them. */
const LostRequests = Component.define({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'LostRequests',
  reads: { lost: { provider: ApiClientListener } },
})
  .make({
    init: () => ({}),
    update: {},
    view: (h) =>
      View.text(
        Arr.join(
          Arr.map(h.reads.lost, ({ method, url }) => `${method} ${url}`),
          ' ',
        ),
      ),
  })
  .pipe(Component.provide([ApiClientListener]))

const ApiClientListenerTest = Layer.merge(ApiClientEvents.layer, TestHost.layer())

describe('ApiClientListener', () => {
  describe('ApiClientEvents', () => {
    it.effect.each([
      {
        lost: `GET ${list.url}`,
        name: 'a request not reached',
        status: undefined,
        verdict: 'a loss',
      },
      { lost: `GET ${list.url}`, name: 'a 500', status: 500, verdict: 'a loss' },
      { lost: '', name: 'a 499', status: 499, verdict: 'an answer' },
    ])('takes $name, sent before it listened, as $verdict', ({ lost, status }) =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        yield* events.publish(ApiClientEvent.RequestFailed({ ...list, status }))

        const root = yield* TestHost.mount(LostRequests, {})
        yield* TestHost.settle

        assert.strictEqual(root.text(), lost)
      }).pipe(Effect.provide(ApiClientListenerTest)),
    )

    it.effect('drops a lost read once it is answered, and keeps an ask of the same address', () =>
      Effect.gen(function* () {
        const events = yield* ApiClientEvents
        const root = yield* TestHost.mount(LostRequests, {})
        yield* TestHost.settle

        yield* events.publish(ApiClientEvent.RequestFailed({ ...create, status: 503 }))
        yield* events.publish(ApiClientEvent.RequestFailed({ ...list, status: 503 }))
        yield* events.publish(ApiClientEvent.RequestSucceeded({ ...list, status: 200 }))
        yield* TestHost.settle

        assert.strictEqual(root.text(), `POST ${create.url}`)
      }).pipe(Effect.provide(ApiClientListenerTest)),
    )
  })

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
