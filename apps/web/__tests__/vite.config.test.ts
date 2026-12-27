import { fileURLToPath } from 'node:url'

import { createServer } from 'vite'

import { assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'

const webRoot = fileURLToPath(new URL('..', import.meta.url))

describe('vite.config', () => {
  it.live(
    "listens on WEB_PORT and proxies the paths the deploy's Router sends to the api, as that Router rewrites them",
    () =>
      Effect.gen(function* () {
        const reached: Array<string> = []
        const api = yield* Effect.acquireRelease(
          Effect.sync(() =>
            Bun.serve({
              fetch: (request) => {
                const url = new URL(request.url)
                reached.push(url.pathname + url.search)
                return new Response('api')
              },
              port: 0,
            }),
          ),
          (server) => Effect.promise(() => server.stop(true)),
        )
        const freePort = yield* Effect.acquireUseRelease(
          Effect.sync(() => Bun.serve({ fetch: () => new Response(), port: 0 })),
          (probe) => Effect.succeed(probe.port),
          (probe) => Effect.promise(() => probe.stop(true)),
        )
        vi.stubEnv('API_PROXY_URL', api.url.origin)
        vi.stubEnv('WEB_PORT', `${freePort}`)
        const web = yield* Effect.acquireRelease(
          Effect.promise(() =>
            createServer({ logLevel: 'silent', root: webRoot }).then((server) => server.listen()),
          ),
          (server) => Effect.promise(() => server.close()),
        )
        const origin = web.resolvedUrls?.local[0] ?? ''

        yield* Effect.forEach(
          ['/api/health', '/api', '/api?x=1', '/apifoo', '/api-docs/x'],
          (path) => Effect.promise(() => fetch(new URL(path, origin)).then((r) => r.text())),
          { concurrency: 1, discard: true },
        )

        assert.strictEqual(new URL(origin).port, `${freePort}`)
        assert.deepStrictEqual(reached, ['/health', '/', '/?x=1'])
      }).pipe(Effect.ensuring(Effect.sync(() => vi.unstubAllEnvs()))),
    30_000,
  )
})
