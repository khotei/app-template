import { fileURLToPath } from 'node:url'

import { createServer, optimizeDeps, resolveConfig } from 'vite'

import { NodeFileSystem } from '@effect/platform-node'
import { assert, describe, it, vi } from '@effect/vitest'
import { Effect, FileSystem } from 'effect'

const webRoot = fileURLToPath(new URL('..', import.meta.url))

/*
 * One server in this process: Vite loads its config once per process, and Effect's `Config` reads
 * the env once, so a second would read the first's env; another env runs Vite as a process of its
 * own.
 */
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

  it.live(
    'fails a dev server without API_PROXY_URL, naming the command that writes it',
    () =>
      Effect.gen(function* () {
        const vite = yield* Effect.acquireRelease(
          Effect.sync(() =>
            Bun.spawn(['bun', '--bun', 'vite'], {
              cwd: webRoot,
              env: { PATH: process.env.PATH ?? '' },
              stderr: 'pipe',
              stdout: 'pipe',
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
      }),
    30_000,
  )
})

describe('main', () => {
  /*
   * Red with "Cannot destructure property 'exportsData'": the page reaches two entries that differ
   * by letter case alone, as `effect/schema` beside the generated client's `effect/Schema`
   * (vitejs/vite#23757). Without the config file, which Vite loads once per process and the first
   * case loads.
   */
  it.live(
    'has the dependencies of every module it reaches bundled by Vite from an empty cache',
    () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem
        const cacheDir = yield* fs.makeTempDirectoryScoped()
        const config = yield* Effect.promise(() =>
          resolveConfig(
            { cacheDir, configFile: false, logLevel: 'silent', root: webRoot },
            'serve',
          ),
        )

        // eslint-disable-next-line @typescript-eslint/no-deprecated -- it bundles with no server
        const { optimized } = yield* Effect.promise(() => optimizeDeps(config))

        assert.containsAllKeys(optimized, ['effect', 'effect/ui/html'])
      }).pipe(Effect.provide(NodeFileSystem.layer)),
    30_000,
  )
})
