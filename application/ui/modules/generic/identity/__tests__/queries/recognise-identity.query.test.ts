import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Schema, Stream } from 'effect'
import { TestClock } from 'effect/testing'
import { Component, Renderer } from 'effect/ui'
import { TestQuery } from 'effect/ui/testing'

import { IdentityUnknownError } from '#api-client'
import { answerDown, answerJson, scriptApi } from '#api-client/testing'
import { RecogniseIdentity } from '#identity/queries/recognise-identity.query'

const identity = { userId: '01980000-0000-7000-8000-000000000001' }
const registered = answerJson(identity, 201)
const known = answerJson(identity)
const identityUnknown = Schema.encodeSync(IdentityUnknownError)(new IdentityUnknownError())
const unknown = answerJson(identityUnknown, 401)

/** The query over `api`. */
const layerRecogniseIdentity = (api: ReturnType<typeof scriptApi>) =>
  RecogniseIdentity.layer.pipe(Layer.provide(api.layer), Layer.provideMerge(TestQuery.layer()))

/** A reader of the query, for the case's life. */
const watchRecognition = RecogniseIdentity.changes({}).pipe(
  Stream.runDrain,
  Effect.forkScoped({ startImmediately: true }),
)

/** A component that reads the query, and leaves its layers open. */
const Reader = Component.define({
  message: Schema.Never,
  model: Schema.Struct({}),
  name: 'Reader',
  queries: { recognition: { args: () => ({}), query: RecogniseIdentity } },
}).make({ init: () => ({}), update: {}, view: (h) => h.el('p') })

describe('RecogniseIdentity', () => {
  it.effect('has the api recognise the user, then reads them by their cookie', () => {
    const api = scriptApi({ 'GET /identity': [known], 'POST /identity': [registered] })
    return Effect.gen(function* () {
      yield* RecogniseIdentity.get({})

      assert.deepStrictEqual(yield* api.calls, ['POST /identity', 'GET /identity'])
    }).pipe(Effect.provide(layerRecogniseIdentity(api)))
  })

  it.effect(
    'has the api recognise the user once, though another reads it an hour later too',
    () => {
      const api = scriptApi({ 'GET /identity': [known], 'POST /identity': [registered] })
      return Effect.gen(function* () {
        yield* watchRecognition
        yield* RecogniseIdentity.get({})
        yield* TestClock.adjust('1 hour')

        yield* watchRecognition
        yield* TestClock.adjust(0)

        assert.deepStrictEqual(yield* api.calls, ['POST /identity', 'GET /identity'])
      }).pipe(Effect.provide(layerRecogniseIdentity(api)))
    },
  )

  it.effect('fails as the user unknown where the browser kept no cookie', () => {
    const api = scriptApi({ 'GET /identity': [unknown], 'POST /identity': [registered] })
    return Effect.gen(function* () {
      const error = yield* Effect.flip(RecogniseIdentity.get({}))

      assert.deepStrictEqual(
        yield* Schema.encodeEffect(RecogniseIdentity.error)(error),
        identityUnknown,
      )
    }).pipe(Effect.provide(layerRecogniseIdentity(api)))
  })

  it.effect('reads no user the api failed to recognise', () => {
    const api = scriptApi({ 'POST /identity': [answerDown] })
    return Effect.gen(function* () {
      yield* Effect.flip(RecogniseIdentity.get({}))

      assert.deepStrictEqual(yield* api.calls, ['POST /identity'])
    }).pipe(Effect.provide(layerRecogniseIdentity(api)))
  })

  it.effect.each([
    { name: 'its tab is shown again', set: TestQuery.setVisible },
    { name: 'the network is back', set: TestQuery.setOnline },
  ])('asks no more by itself after a failure once $name', ({ set }) => {
    const api = scriptApi({ 'POST /identity': [answerDown] })
    return Effect.gen(function* () {
      yield* watchRecognition
      yield* Effect.flip(RecogniseIdentity.get({}))

      yield* set(false)
      yield* set(true)

      assert.lengthOf(yield* TestQuery.fetches, 1)
    }).pipe(Effect.provide(layerRecogniseIdentity(api)))
  })

  it.effect('asks nothing as a server renders its reader, whoever provides it', () => {
    const api = scriptApi({ 'GET /identity': [known], 'POST /identity': [registered] })
    const layer = RecogniseIdentity.layer.pipe(Layer.provide(api.layer))
    return Effect.gen(function* () {
      yield* Renderer.prerender(Component.provide(Reader, layer), {})

      assert.deepStrictEqual(yield* api.calls, [])
    })
  })
})
