import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer, Ref } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'

import { PageRoute, WebApp } from '#web/layer'
import { ClientBundle } from '#web/server/client-bundle'
import { PageDocument } from '#web/server/page-document'

/** `routes`' handler: one app for every request it answers. */
const serveRoutes = <E>(routes: Layer.Layer<never, E, HttpRouter.HttpRouter>) =>
  routes.pipe(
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

/** The web's handler over `code` as its client bundle. */
const serve = (code: Effect.Effect<string>) =>
  serveRoutes(WebApp.pipe(Layer.provide(Layer.succeed(ClientBundle, { code }))))

const apiUrlConfig = ConfigProvider.layer(
  ConfigProvider.fromUnknown({ API_URL: 'https://api.test/?stage=a&b' }),
)

/** The web's answer to `request`, its page naming `API_URL` as the api's address. */
const respond = (request: Request) =>
  serve(Effect.succeed('console.log("hydrated")')).pipe(
    Effect.flatMap((answer) => answer(request)),
    Effect.scoped,
    Effect.provide(apiUrlConfig),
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

describe('PageRoute', () => {
  it.effect('fills the page into the document its root gives, naming the api', () =>
    Effect.gen(function* () {
      const template =
        '<html><head></head><body><main id="root"><!--app-html--></main></body></html>'
      const answer = yield* serveRoutes(
        PageRoute.pipe(
          Layer.provide(
            Layer.succeed(PageDocument, {
              fill: (rendered) => HtmlServer.document(template, rendered),
            }),
          ),
        ),
      )

      const response = yield* answer(new Request('http://web.test/'))
      const html = yield* Effect.promise(() => response.text())

      assert.strictEqual(response.status, 200)
      assert.include(
        html,
        '<head><meta name="api-url" content="https://api.test/?stage=a&#38;b" /></head>',
      )
      assert.match(html, /<main id="root">.*<p class="health">API status: checking…<\/p>.*<\/main>/)
      assert.match(html, /<script type="application\/json" id="state">\{.*\}<\/script><\/body>/)
    }).pipe(Effect.scoped, Effect.provide(apiUrlConfig)),
  )
})
