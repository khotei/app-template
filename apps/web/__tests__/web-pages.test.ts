import { assert, describe, it } from '@effect/vitest'
import { Effect, type Layer } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'

import { layerWebPages } from '#web/server/web-pages'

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
          Effect.map((response) => HttpServerResponse.toWeb(response)),
        ),
    ),
  )

describe('layerWebPages', () => {
  it.effect('fills the page into the document it is given', () =>
    Effect.gen(function* () {
      const template =
        '<html><head></head><body><main id="root"><!--app-html--></main></body></html>'
      const answer = yield* serveRoutes(
        layerWebPages({ document: (rendered) => HtmlServer.document(template, rendered) }),
      )

      const response = yield* answer(new Request('http://web.test/'))
      const html = yield* Effect.promise(() => response.text())

      assert.strictEqual(response.status, 200)
      assert.match(html, /<main id="root">.*<p class="health">API status: checking…<\/p>.*<\/main>/)
      // No query settled on the server: the health check is left to the browser.
      assert.match(
        html,
        /<script type="application\/json" id="state">\{.*"~query":\{\}.*\}<\/script><\/body>/,
      )
    }).pipe(Effect.scoped),
  )
})
