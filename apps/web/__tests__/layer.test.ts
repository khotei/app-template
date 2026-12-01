import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import {
  HttpClient,
  type HttpClientRequest,
  HttpClientResponse,
  HttpRouter,
  HttpServerRequest,
  HttpServerResponse,
} from 'effect/http'

import { WebApp } from '#web/layer'
import { ClientBundle } from '#web/server/client-bundle'

/** The web's answer to `request`, reaching the api through `http`. */
const respond = (request: Request, http: HttpClient.HttpClient) =>
  Effect.gen(function* () {
    const app = yield* HttpRouter.toHttpEffect(
      WebApp.pipe(
        Layer.provide([
          Layer.succeed(ClientBundle, 'console.log("hydrated")'),
          Layer.succeed(HttpClient.HttpClient, http),
        ]),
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
      ConfigProvider.layer(ConfigProvider.fromUnknown({ API_URL: 'http://api.test' })),
    ),
  )

const noHttp = HttpClient.make(() => Effect.die('the page calls no api'))

describe('WebApp', () => {
  it.effect('renders the page with the health panel and the script that hydrates it', () =>
    Effect.gen(function* () {
      const response = yield* respond(new Request('http://web.test/'), noHttp)
      const html = yield* Effect.promise(() => response.text())

      assert.strictEqual(response.status, 200)
      assert.match(response.headers.get('content-type') ?? '', /^text\/html/)
      assert.include(html, '<p id="health" class="health">API status: checking…</p>')
      assert.include(html, '<script type="module" src="/client.js"></script>')
    }),
  )

  it.effect('serves the client bundle the page loads', () =>
    Effect.gen(function* () {
      const response = yield* respond(new Request('http://web.test/client.js'), noHttp)

      assert.match(response.headers.get('content-type') ?? '', /^text\/javascript/)
      assert.strictEqual(yield* Effect.promise(() => response.text()), 'console.log("hydrated")')
    }),
  )

  it.effect('forwards /api/* to the api without the prefix and the browser host', () =>
    Effect.gen(function* () {
      const sent: Array<HttpClientRequest.HttpClientRequest> = []
      const api = HttpClient.make((request) =>
        Effect.sync(() => sent.push(request)).pipe(
          Effect.as(HttpClientResponse.fromWeb(request, Response.json({ status: 'ok' }))),
        ),
      )

      const response = yield* respond(
        new Request('http://web.test/api/health?probe=1', { headers: { host: 'web.test' } }),
        api,
      )

      assert.deepStrictEqual(yield* Effect.promise(() => response.json()), { status: 'ok' })
      assert.strictEqual(sent[0]?.url, 'http://api.test/health')
      assert.deepStrictEqual(sent[0]?.urlParams.params, [['probe', '1']])
      assert.isUndefined(sent[0]?.headers.host)
    }),
  )

  it.effect('forwards a path that names another host to the api still', () =>
    Effect.gen(function* () {
      const sent: Array<HttpClientRequest.HttpClientRequest> = []
      const api = HttpClient.make((request) =>
        Effect.sync(() => sent.push(request)).pipe(
          Effect.as(HttpClientResponse.fromWeb(request, Response.json({}))),
        ),
      )

      yield* respond(new Request('http://web.test/api//evil.example/steal'), api)

      assert.strictEqual(sent[0]?.url, 'http://api.test//evil.example/steal')
    }),
  )
})
