import { fileURLToPath } from 'node:url'

import { assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { createServer } from 'vite'

const webRoot = fileURLToPath(new URL('..', import.meta.url))

describe('vite.config', () => {
  it.live(
    "proxies the paths the deploy's Router sends to the api, as that Router rewrites them",
    () =>
      Effect.gen(function* () {
        const reached: Array<string> = []
        const api = yield* Effect.acquireRelease(
          Effect.sync(() =>
            Bun.serve({
              port: 0,
              fetch: (request) => {
                const url = new URL(request.url)
                reached.push(url.pathname + url.search)
                return new Response('api')
              },
            }),
          ),
          (server) => Effect.promise(() => server.stop(true)),
        )
        vi.stubEnv('API_PROXY_URL', api.url.origin)
        const web = yield* Effect.acquireRelease(
          Effect.promise(() =>
            createServer({ root: webRoot, logLevel: 'silent', server: { port: 0 } }).then(
              (server) => server.listen(),
            ),
          ),
          (server) => Effect.promise(() => server.close()),
        )
        const origin = web.resolvedUrls?.local[0] ?? ''

        yield* Effect.forEach(
          ['/api/health', '/api', '/api?x=1', '/apifoo', '/api-docs/x'],
          (path) => Effect.promise(() => fetch(new URL(path, origin)).then((r) => r.text())),
          { discard: true },
        )

        assert.deepStrictEqual(reached, ['/health', '/', '/?x=1'])
      }).pipe(Effect.scoped, Effect.ensuring(Effect.sync(() => vi.unstubAllEnvs()))),
    30_000,
  )
})
