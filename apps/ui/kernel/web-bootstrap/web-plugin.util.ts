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
  /** The web's server entry, as a Vite module id. */
  readonly entry: string
  /** The folder the client is built into. */
  readonly outDir: string
  /** The web's own port on a start by hand, Vite's when absent. */
  readonly port: Option.Option<number>
  /** The folder the server entry's handler is built into, never inside `outDir`. */
  readonly serverOutDir: string
}

/**
 * The settings of a web's Vite: the client's folder; and the web's port on a start by hand, strict,
 * as the stack's start is, so a taken port fails it rather than moving it. What whoever starts Vite
 * names wins: Vite puts a plugin's settings over those of its start, so each is asked for here.
 *
 * WORKAROUND(no issue): the stack passes the same port itself, as Alchemy picks it before Vite
 * reads this config (`runtime/apps/web.app.ts`); its copy there goes when Alchemy reads the port
 * from this config.
 */
const buildSettings = ({ outDir, port }: WebPluginOptions): Plugin => ({
  config: ({ build, server }) => ({
    build: { outDir: build?.outDir ?? outDir },
    server: Option.match(port, {
      onNone: () => ({}),
      onSome: (value) => ({
        port: server?.port ?? value,
        strictPort: server?.strictPort ?? true,
      }),
    }),
  }),
  name: 'app-template:web-settings',
})

/**
 * A web of the project as one Vite plugin: Tailwind, the page rendered by the web's server entry,
 * the page's reload, and the settings of its build and dev server. Vite restarts on a save of the
 * web's `vite.config.ts` alone: an edit of this file needs a new start.
 */
export const webPlugin = (options: WebPluginOptions): PluginOption => [
  buildSettings(options),
  tailwindcss(),
  plugin({ entry: options.entry, serverOutDir: options.serverOutDir }),
  reloadOnServerSave,
]
