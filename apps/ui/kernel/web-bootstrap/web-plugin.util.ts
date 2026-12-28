import tailwindcss from '@tailwindcss/vite'
import type { Plugin, PluginOption } from 'vite'

import { Config, ConfigProvider, Effect, Option } from 'effect'
import { plugin } from 'effect/ui/html/HtmlServerVite'

/**
 * Reloads the open page on a save of a module the server renders it from.
 *
 * WORKAROUND(no issue): Vite reloads the page on a save of the client's modules alone, while
 * effect/ui's plugin reimports the server's on the next request; it goes when the plugin reloads.
 */
const reloadOnServerSave: Plugin = {
  hotUpdate({ modules, server }) {
    if (this.environment.name === 'ssr' && modules.length > 0)
      server.environments.client.hot.send({ type: 'full-reload' })
  },
  name: 'app-template:reload-on-server-save',
}

interface WebPluginOptions {
  /** The address the page calls the api at, which Vite bakes into the page's code. */
  readonly apiUrl: Config.Config<string>
  /** The web's own port on a start by hand, Vite's when absent. */
  readonly port: Config.Config<Option.Option<number>>
}

/** `apiUrl`, or how to get it where it is missing: Bun passes a missing `--env-file` over in silence. */
const requireApiUrl = (apiUrl: Config.Config<string>) =>
  apiUrl.pipe(
    Config.orElse((error) =>
      Config.fail(
        new ConfigProvider.SourceError({
          message: `${error.message}: the stack writes it to .alchemy/app.env; run make app-start MODE=local (or make app-start) on the tree's stage first`,
        }),
      ),
    ),
  )

/**
 * The settings of a web's Vite: the client's folder; the api's address, asked here so that a start or
 * a build without it fails and not the page in the browser; and the web's port on a start by hand, strict, as the stack's start is, so a
 * taken port fails it rather than moving it. A port whoever starts Vite names wins.
 *
 * WORKAROUND(no issue): the stack passes the same port itself, as Alchemy picks it before Vite
 * reads this config (`runtime/apps/web.app.ts`); its copy there goes when Alchemy reads the port
 * from this config.
 */
const buildSettings = ({ apiUrl, port }: WebPluginOptions): Plugin => ({
  config: ({ server }) =>
    Effect.runPromise(
      Effect.gen(function* () {
        yield* requireApiUrl(apiUrl)
        const ownPort = yield* port

        return {
          build: { outDir: 'dist/client' },
          server: Option.match(
            Option.filter(ownPort, () => server?.port === undefined),
            {
              onNone: () => ({}),
              onSome: (value) => ({ port: value, strictPort: true }),
            },
          ),
        }
      }),
    ),
  name: 'app-template:web-settings',
})

/**
 * A web of the project as one Vite plugin: Tailwind, the page rendered by the web's
 * `app/server/main.ts`, the page's reload, and the settings of its build and dev server.
 */
export const webPlugin = (options: WebPluginOptions): PluginOption => [
  buildSettings(options),
  tailwindcss(),
  plugin({ entry: '/app/server/main.ts', serverOutDir: 'dist/server' }),
  reloadOnServerSave,
]
