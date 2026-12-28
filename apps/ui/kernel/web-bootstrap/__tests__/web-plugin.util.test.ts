import { type InlineConfig, resolveConfig } from 'vite'

import { assert, describe, it } from '@effect/vitest'
import { Config, ConfigProvider, Effect, Option } from 'effect'

import { webPlugin } from '#kernel/web-bootstrap/web-plugin.util'

const apiUrl = Config.succeed('http://api.test')
const ownPort = Config.succeed(Option.some(4100))

const absent = Config.fail(new ConfigProvider.SourceError({ message: 'VITE_API_URL is absent' }))

/** Vite's config of a web that takes `webPlugin` alone, as a start with `inline` resolves it. */
const resolveWeb = (options: Parameters<typeof webPlugin>[0], inline: InlineConfig = {}) =>
  Effect.tryPromise({
    catch: String,
    try: () =>
      resolveConfig({ ...inline, configFile: false, plugins: [webPlugin(options)] }, 'serve'),
  })

describe('webPlugin', () => {
  it.effect("listens on the web's own port, strictly", () =>
    Effect.gen(function* () {
      const { server } = yield* resolveWeb({ apiUrl, port: ownPort })

      assert.strictEqual(server.port, 4100)
      assert.isTrue(server.strictPort)
    }),
  )

  it.effect('leaves the port to whoever starts Vite with one', () =>
    Effect.gen(function* () {
      const { server } = yield* resolveWeb({ apiUrl, port: ownPort }, { server: { port: 4200 } })

      assert.strictEqual(server.port, 4200)
    }),
  )

  it.effect("listens on Vite's port when the web has none", () =>
    Effect.gen(function* () {
      const { server } = yield* resolveWeb({ apiUrl, port: Config.succeed(Option.none()) })

      assert.strictEqual(server.port, 5173)
    }),
  )

  it.effect("starts nothing without the api's address, and says how to get it", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(resolveWeb({ apiUrl: absent, port: ownPort }))

      assert.include(error, 'run make app-start')
    }),
  )
})
