import { fileURLToPath } from 'node:url'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import { Effect, FileSystem, type Layer } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'

import { rootId, stateId } from '#web/app/web-page'
import { WebApp } from '#web/web.layer'

const documentPath = fileURLToPath(new URL('../index.html', import.meta.url))

/** `routes`' handler: one app for every request it answers. */
const serveRoutes = <E>(routes: Layer.Layer<never, E, HttpRouter.HttpRouter>) =>
  Effect.map(
    HttpRouter.toHttpEffect(routes),
    (app) => (request: Request) =>
      app.pipe(
        Effect.provideService(
          HttpServerRequest.HttpServerRequest,
          HttpServerRequest.fromWeb(request),
        ),
        Effect.map((response) => HttpServerResponse.toWeb(response)),
      ),
  )

describe('WebApp.layer', () => {
  it.effect("fills the page into the web's document, under the ids the browser looks up", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const template = yield* fs.readFileString(documentPath)
      const answer = yield* serveRoutes(
        WebApp.layer({ document: (rendered) => HtmlServer.document(template, rendered) }),
      )

      const response = yield* answer(new Request('http://web.test/'))
      const html = yield* Effect.promise(() => response.text())

      assert.strictEqual(response.status, 200)
      assert.match(
        html,
        new RegExp(
          `<(\\w+)\\b[^>]* id="${rootId}"[^>]*>(?:(?!</\\1>).)*<p[^>]* role="status"[^>]*>API status: checking…</p>`,
        ),
      )
      // No query settled on the server: the health check is left to the browser.
      assert.match(
        html,
        new RegExp(
          `<script type="application/json" id="${stateId}">\\{.*"~query":\\{\\}.*\\}</script></body>`,
        ),
      )
    }).pipe(Effect.provide(BunFileSystem.layer)),
  )
})
