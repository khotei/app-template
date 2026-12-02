import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer, Ref } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'

import { WebApp } from '#web/layer'
import { ClientBundle } from '#web/server/client-bundle'

/** The web's handler over `code` as its client bundle: one app for every request it answers. */
const serve = (code: Effect.Effect<string>) =>
  WebApp.pipe(
    Layer.provide(Layer.succeed(ClientBundle, { code })),
    HttpRouter.toHttpEffect,
    Effect.map(
      (app) => (request: Request) =>
        app.pipe(
          Effect.provideService(
            HttpServerRequest.HttpServerRequest,
            HttpServerRequest.fromWeb(request),
          ),
          Effect.map(HttpServerResponse.toWeb),
        ),
    ),
  )

/** The web's answer to `request`, its page naming `API_URL` as the api's address. */
const respond = (request: Request) =>
  serve(Effect.succeed('console.log("hydrated")')).pipe(
    Effect.flatMap((answer) => answer(request)),
    Effect.scoped,
    Effect.provide(
      ConfigProvider.layer(ConfigProvider.fromUnknown({ API_URL: 'https://api.test/?stage=a&b' })),
    ),
  )
describe('WebApp', () => {
  it.effect('renders the health panel as checking, with the script that hydrates it', () =>
    Effect.gen(function* () {
      const response = yield* respond(new Request('http://web.test/'))
      const html = yield* Effect.promise(() => response.text())

      assert.strictEqual(response.status, 200)
      assert.match(response.headers.get('content-type') ?? '', /^text\/html/)
      assert.include(html, '<p class="health">API status: checking…</p>')
      assert.include(html, '<script type="module" src="/client.js"></script>')
    }),
  )

  it.effect('asks the api nothing on the server, leaving the health check to the browser', () =>
    Effect.gen(function* () {
      const response = yield* respond(new Request('http://web.test/'))
      const html = yield* Effect.promise(() => response.text())

      assert.match(
        html,
        /<script type="application\/json" id="state">\{.*"~query":\{\}.*\}<\/script>/,
      )
    }),
  )

  it.effect("names the api's address in the page, for the client to call it", () =>
    Effect.gen(function* () {
      const response = yield* respond(new Request('http://web.test/'))
      const html = yield* Effect.promise(() => response.text())

      assert.include(html, '<meta name="api-url" content="https://api.test/?stage=a&#38;b" />')
    }),
  )

  it.effect('serves the client bundle the page loads, its latest on each request', () =>
    Effect.gen(function* () {
      const latest = yield* Ref.make('console.log("one")')
      const answer = yield* serve(Ref.get(latest))

      const first = yield* answer(new Request('http://web.test/client.js'))
      yield* Ref.set(latest, 'console.log("two")')
      const second = yield* answer(new Request('http://web.test/client.js'))

      assert.match(first.headers.get('content-type') ?? '', /^text\/javascript/)
      assert.strictEqual(yield* Effect.promise(() => first.text()), 'console.log("one")')
      assert.strictEqual(yield* Effect.promise(() => second.text()), 'console.log("two")')
    }).pipe(Effect.scoped),
  )
})
