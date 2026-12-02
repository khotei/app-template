import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer, Stream } from 'effect'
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
