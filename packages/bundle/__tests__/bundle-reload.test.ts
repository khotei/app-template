import { assert, describe, it } from '@effect/vitest'
import { Context, Effect, Layer, Stream } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'

import { BundleClient } from '#bundle/bundle.client'
import { BundleReload } from '#bundle/bundle-reload'

/** The route's answer to `GET /reload` over a bundle built twice more after the page opened. */
const respond = Effect.gen(function* () {
  const app = yield* HttpRouter.toHttpEffect(
    BundleReload.layerRoute('/reload').pipe(
      Layer.provide(
        Layer.succeed(BundleClient, {
          code: Effect.succeed(''),
          rebuilds: Stream.make(undefined, undefined),
        }),
      ),
    ),
  )
  const response = yield* app.pipe(
    Effect.provideService(
      HttpServerRequest.HttpServerRequest,
      HttpServerRequest.fromWeb(new Request('http://web.test/reload')),
    ),
  )
  return HttpServerResponse.toWeb(response)
}).pipe(Effect.scoped)

describe('BundleReload.layerRoute', () => {
  it.effect('streams an event per build, after asking for a quick reconnect', () =>
    Effect.gen(function* () {
      const response = yield* respond

      assert.match(response.headers.get('content-type') ?? '', /^text\/event-stream/)
      assert.strictEqual(
        yield* Effect.promise(() => response.text()),
        'retry: 250\n\ndata: built\n\ndata: built\n\n',
      )
    }),
  )
})

/** A page's bundle, as an app declares the one its page loads. */
class PageBundle extends Context.Service<PageBundle, { readonly code: Effect.Effect<string> }>()(
  '@app-template/packages/bundle/__tests__/PageBundle',
) {}

describe('BundleReload.layerBundle', () => {
  it.effect("serves the client's latest build, followed by the script that reloads the page", () =>
    Effect.gen(function* () {
      const bundle = yield* PageBundle
      const code = yield* bundle.code

      assert.isTrue(code.startsWith('console.log("app")'))
      assert.include(code, 'new EventSource("/reload")')
    }).pipe(
      Effect.provide(
        BundleReload.layerBundle(PageBundle, '/reload').pipe(
          Layer.provide(
            Layer.succeed(BundleClient, {
              code: Effect.succeed('console.log("app")'),
              rebuilds: Stream.empty,
            }),
          ),
        ),
      ),
    ),
  )
})
