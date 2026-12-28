import tailwindcss from '@tailwindcss/vite'
import type { Plugin, PluginOption } from 'vite'

import { Option } from 'effect'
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

export interface WebPluginOptions {
  /** The web's own port on a start by hand, Vite's when absent. */
  readonly port: Option.Option<number>
}

/**
 * The settings of a web's Vite: the client's folder; and the web's port on a start by hand, strict,
 * as the stack's start is, so a taken port fails it rather than moving it. A port whoever starts
 * Vite names wins.
 *
 * WORKAROUND(no issue): the stack passes the same port itself, as Alchemy picks it before Vite
 * reads this config (`runtime/apps/web.app.ts`); its copy there goes when Alchemy reads the port
 * from this config.
 */
const buildSettings = ({ port }: WebPluginOptions): Plugin => ({
  config: ({ server }) => ({
    build: { outDir: 'dist/client' },
    server: Option.match(
      Option.filter(port, () => server?.port === undefined),
      {
        onNone: () => ({}),
        onSome: (value) => ({ port: value, strictPort: true }),
      },
    ),
  }),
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
