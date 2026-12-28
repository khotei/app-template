import { type InlineConfig, resolveConfig } from 'vite'

import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { webPlugin, type WebPluginOptions } from '#kernel/web-bootstrap/web-plugin.util'

const ownPort = Option.some(4100)

/** Vite's config of a web that takes `webPlugin` alone, as a start with `inline` resolves it. */
const resolveWeb = (options: WebPluginOptions, inline: InlineConfig = {}) =>
  Effect.tryPromise({
    catch: String,
    try: () =>
      resolveConfig({ ...inline, configFile: false, plugins: [webPlugin(options)] }, 'serve'),
  })

describe('webPlugin', () => {
  it.effect("listens on the web's own port, strictly", () =>
    Effect.gen(function* () {
      const { server } = yield* resolveWeb({ port: ownPort })

      assert.strictEqual(server.port, 4100)
      assert.isTrue(server.strictPort)
    }),
  )

  it.effect('leaves the port to whoever starts Vite with one', () =>
    Effect.gen(function* () {
      const { server } = yield* resolveWeb({ port: ownPort }, { server: { port: 4200 } })

      assert.strictEqual(server.port, 4200)
    }),
  )

  it.effect("listens on Vite's port when the web has none", () =>
    Effect.gen(function* () {
      const { server } = yield* resolveWeb({ port: Option.none() })

      assert.strictEqual(server.port, 5173)
    }),
  )
})
