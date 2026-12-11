import { fileURLToPath } from 'node:url'

import { assert, describe, it, vi } from '@effect/vitest'
import { Effect } from 'effect'
import { createServer } from 'vite'

const webRoot = fileURLToPath(new URL('..', import.meta.url))

/** A port no process listens on now. */
const findFreePort = () => {
  const probe = Bun.serve({ port: 0, fetch: () => new Response() })
  const { port } = probe
  probe.stop(true)
  return port
}

// One server in this process: Vite loads its config once per process, and Effect's `Config` reads
// the env once, so a second would read the first's env; another env runs Vite as a process of its own.
describe('vite.config', () => {
  it.live(
    "listens on WEB_PORT and proxies the paths the deploy's Router sends to the api, as that Router rewrites them",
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
        const port = findFreePort()
        vi.stubEnv('API_PROXY_URL', api.url.origin)
        vi.stubEnv('WEB_PORT', `${port}`)
        const web = yield* Effect.acquireRelease(
          Effect.promise(() =>
            createServer({ root: webRoot, logLevel: 'silent' }).then((server) => server.listen()),
          ),
          (server) => Effect.promise(() => server.close()),
        )
        const origin = web.resolvedUrls?.local[0] ?? ''

        yield* Effect.forEach(
          ['/api/health', '/api', '/api?x=1', '/apifoo', '/api-docs/x'],
          (path) => Effect.promise(() => fetch(new URL(path, origin)).then((r) => r.text())),
          { discard: true },
        )

        assert.strictEqual(new URL(origin).port, `${port}`)
        assert.deepStrictEqual(reached, ['/health', '/', '/?x=1'])
      }).pipe(Effect.scoped, Effect.ensuring(Effect.sync(() => vi.unstubAllEnvs()))),
    30_000,
  )

  it.live(
    'fails a dev server without API_PROXY_URL, naming the command that writes it',
    () =>
      Effect.gen(function* () {
        const vite = yield* Effect.acquireRelease(
          Effect.sync(() =>
            Bun.spawn(['bun', '--bun', 'vite'], {
              cwd: webRoot,
              env: { PATH: process.env.PATH ?? '' },
              stdout: 'pipe',
              stderr: 'pipe',
            }),
          ),
          (process) => Effect.sync(() => process.kill()),
        )
        const output = yield* Effect.promise(() =>
          Promise.all([new Response(vite.stdout).text(), new Response(vite.stderr).text()]),
        )

        assert.notStrictEqual(yield* Effect.promise(() => vite.exited), 0)
        assert.match(
          output.join(''),
          /API_PROXY_URL.*the stack writes it to \.alchemy\/app\.env; run make app-start MODE=local/,
        )
      }).pipe(Effect.scoped),
    30_000,
  )
})
