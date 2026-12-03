import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'

import { PageRoute } from '#web/layer'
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

const apiUrlConfig = ConfigProvider.layer(
  ConfigProvider.fromUnknown({ API_URL: 'https://api.test/?stage=a&b' }),
)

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
      // No query settled on the server: the health check is left to the browser.
      assert.match(
        html,
        /<script type="application\/json" id="state">\{.*"~query":\{\}.*\}<\/script><\/body>/,
      )
    }).pipe(Effect.scoped, Effect.provide(apiUrlConfig)),
  )
})
