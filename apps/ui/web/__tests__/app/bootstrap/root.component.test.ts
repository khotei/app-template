import { fileURLToPath } from 'node:url'

import { BunFileSystem } from '@effect/platform-bun'
import { assert, describe, it } from '@effect/vitest'
import type { Layer } from 'effect'
import { ConfigProvider, Effect, FileSystem } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'
import { HtmlServer } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'

import { apiUrl, scriptApi } from '@app-template/ui-kernel/api-client/testing'
import { chatId } from '@app-template/ui/chat/testing'

import { Root } from '#app/bootstrap/root.component'
import { PagesRoute } from '#pages/pages.route'

/** The api's address, which the page's client reads. */
const WebConfigTest = ConfigProvider.layer(ConfigProvider.fromUnknown({ VITE_API_URL: apiUrl }))

const documentPath = fileURLToPath(new URL('../../../index.html', import.meta.url))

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

describe('Root', () => {
  it.effect("fills the page into the web's document, under the ids the browser looks up", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem
      const template = yield* fs.readFileString(documentPath)
      const answer = yield* serveRoutes(
        layerHttp(Root, {
          document: (rendered) => HtmlServer.document(template, rendered),
          routes: PagesRoute,
        }),
      )

      const response = yield* answer(new Request('http://web.test/'))
      const html = yield* Effect.promise(() => response.text())

      assert.strictEqual(response.status, 200)
      assert.match(
        html,
        new RegExp(
          `<div id="root"[^>]*>.*<nav[^>]* aria-label="Chats".*<main.*role="status" aria-label="Loading…".*</main>`,
        ),
      )
      assert.deepStrictEqual(html.match(/(?<=<title[^>]*>).*?(?=<\/title>)/g), ['App Template'])
      // No query settled on the server: the page's calls are left to the browser.
      assert.match(
        html,
        new RegExp(
          `<script type="application/json" id="state">\\{.*"~query":\\{\\}.*\\}</script></body>`,
        ),
      )
    }).pipe(Effect.provide([BunFileSystem.layer, WebConfigTest])),
  )

  it.effect('renders the page without a call of the api', () => {
    const { calls, fetch } = scriptApi({})
    return Effect.gen(function* () {
      const answer = yield* serveRoutes(
        layerHttp(Root, { document: (rendered) => rendered.html, routes: PagesRoute }),
      )

      const response = yield* answer(new Request('http://web.test/'))

      const html = yield* Effect.promise(() => response.text())
      assert.deepStrictEqual(yield* calls, [])
      assert.include(html, 'aria-label="Loading…"')
      assert.notInclude(html, 'role="alert"')
    }).pipe(Effect.provide([WebConfigTest, fetch]))
  })

  it.effect("opens a chat's address with a spinner beside the open panel", () =>
    Effect.gen(function* () {
      const answer = yield* serveRoutes(
        layerHttp(Root, { document: (rendered) => rendered.html, routes: PagesRoute }),
      )

      const response = yield* answer(new Request(`http://web.test/chats/${chatId}`))

      const html = yield* Effect.promise(() => response.text())
      assert.strictEqual(response.status, 200)
      assert.include(html, 'aria-label="Loading…"')
      assert.match(html, /<nav[^>]* aria-label="Chats".*<button[^>]* aria-expanded="true"/)
    }).pipe(Effect.provide(WebConfigTest)),
  )

  it.effect('answers 404 at the address of a chat whose id is none', () =>
    Effect.gen(function* () {
      const answer = yield* serveRoutes(
        layerHttp(Root, { document: (rendered) => rendered.html, routes: PagesRoute }),
      )

      const response = yield* answer(new Request('http://web.test/chats/abc'))

      assert.strictEqual(response.status, 404)
    }).pipe(Effect.provide(WebConfigTest)),
  )
})
