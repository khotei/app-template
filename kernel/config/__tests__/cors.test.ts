import { assert, describe, it } from '@effect/vitest'
import { ConfigProvider, Effect, Layer } from 'effect'
import { HttpRouter, HttpServerResponse } from 'effect/http'

import { CorsFromConfig } from '#kernel/config/config'

/**
 * The answer to `request` of a router with `GET /health` under `CorsFromConfig`, sent as a server
 * sends it: the CORS headers of a routed response are added on its way out.
 */
const respond = (request: Request) =>
  Effect.acquireUseRelease(
    Effect.sync(() =>
      HttpRouter.toWebHandler(
        HttpRouter.add('GET', '/health', HttpServerResponse.jsonUnsafe({ status: 'ok' })).pipe(
          Layer.provide(CorsFromConfig),
          Layer.provide(
            ConfigProvider.layer(ConfigProvider.fromUnknown({ CORS_ORIGIN: 'https://web.test' })),
          ),
        ),
        { disableLogger: true },
      ),
    ),
    ({ handler }) => Effect.promise(() => handler(request)),
    ({ dispose }) => Effect.promise(dispose),
  )

describe('CorsFromConfig', () => {
  it.effect("answers a preflight with the setting's origin", () =>
    Effect.gen(function* () {
      const response = yield* respond(
        new Request('https://api.test/health', {
          method: 'OPTIONS',
          headers: { origin: 'https://web.test', 'access-control-request-method': 'GET' },
        }),
      )

      assert.strictEqual(response.status, 204)
      assert.strictEqual(response.headers.get('access-control-allow-origin'), 'https://web.test')
      assert.include(response.headers.get('access-control-allow-methods') ?? '', 'GET')
    }),
  )

  it.effect("answers a GET with the setting's origin", () =>
    Effect.gen(function* () {
      const response = yield* respond(
        new Request('https://api.test/health', { headers: { origin: 'https://web.test' } }),
      )

      assert.strictEqual(response.status, 200)
      assert.strictEqual(response.headers.get('access-control-allow-origin'), 'https://web.test')
    }),
  )
})
