import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'

import { WebApp } from '#web/layer'
import { ClientBundle } from '#web/server/client-bundle'

/** The web's answer to `request`, its page naming `API_URL` as the api's address. */
const respond = (request: Request) =>
  Effect.gen(function* () {
    const app = yield* HttpRouter.toHttpEffect(
      WebApp.pipe(
        Layer.provide(
          Layer.succeed(ClientBundle, { code: Effect.succeed('console.log("hydrated")') }),
        ),
      ),
    )
    const response = yield* app.pipe(
      Effect.provideService(
        HttpServerRequest.HttpServerRequest,
        HttpServerRequest.fromWeb(request),
      ),
    )
    return HttpServerResponse.toWeb(response)
  }).pipe(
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

  it.effect('serves the client bundle the page loads', () =>
    Effect.gen(function* () {
      const response = yield* respond(new Request('http://web.test/client.js'))

      assert.match(response.headers.get('content-type') ?? '', /^text\/javascript/)
      assert.strictEqual(yield* Effect.promise(() => response.text()), 'console.log("hydrated")')
    }),
  )
})
