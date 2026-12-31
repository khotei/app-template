import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'
import { Component } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { HtmlLocator, HtmlPlay } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'

import { answerDown, answerJson, scriptApi } from '@app-template/ui/api-client/testing'

import { IdentityGate } from '#features/identity'
import { IdentityRecognition } from '#identity'

const identity = { userId: '01980000-0000-7000-8000-000000000001' }

/** The gate, and beside it what waits for the user too, as a side panel's list does. */
const GateAndNeighbour = Html.component({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'GateAndNeighbour',
}).make({
  init: () => ({}),
  update: {},
  view: (h) =>
    h.div.children(
      IdentityGate(h, { slots: { page: h.p.children('the page') } }),
      IdentityRecognition(h, { slots: { succeeded: h.p.children('the neighbour') } }),
    ),
})

describe('IdentityGate', () => {
  it.effect('shares one recognition with what stands beside it, by another try too', () => {
    const { calls, layer } = scriptApi({
      'GET /identity': [answerJson(identity)],
      'POST /identity': [answerDown, answerJson(identity, 201)],
    })
    return Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Component.provide(GateAndNeighbour, layer), {})
      yield* play.expect(Locator.text('the neighbour')).toBeAbsent()

      yield* play.click(HtmlLocator.role('button', { name: 'Try again' }))

      yield* play.expect(Locator.text('the page')).toHaveCount(1)
      yield* play.expect(Locator.text('the neighbour')).toHaveCount(1)
      assert.deepStrictEqual(yield* calls, ['POST /identity', 'POST /identity', 'GET /identity'])
    }).pipe(Effect.provide(TestHost.layer()))
  })
})
