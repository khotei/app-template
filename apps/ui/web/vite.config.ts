import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

import { Config, ConfigProvider, Effect, Option } from 'effect'
import { plugin } from 'effect/ui/html/HtmlServerVite'

import { UiEnv } from '@app-template/ui-packages/config'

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

/*
 * The api's address, which the page's client reads (`app/platform/web-platform.layer.ts`) and Vite bakes
 * into its code: read here so that a start or a build without it fails, with how to get it, and not
 * the page in the browser. Bun passes a missing `--env-file` over without a word.
 */
Effect.runSync(
  UiEnv.config.VITE_API_URL.pipe(
    Config.orElse((error) =>
      Config.fail(
        new ConfigProvider.SourceError({
          message: `${error.message}: the stack writes it to .alchemy/app.env; run make app-start MODE=local (or make app-start) on the tree's stage first`,
        }),
      ),
    ),
  ),
)

/**
 * The port past the tree's base, from `.alchemy/app.env`, on a start by hand: strict, as the
 * stack's start is, so a taken port fails it rather than moving it.
 *
 * WORKAROUND(no issue): the stack passes the same port itself, as Alchemy picks it before Vite
 * reads this config (`runtime/apps/web.app.ts`); its copy there goes when Alchemy reads the port
 * from this config.
 */
const webPort = Effect.runSync(UiEnv.config.WEB_PORT)

const listen = Option.match(webPort, {
  onNone: () => ({}),
  onSome: (port) => ({ port, strictPort: true }),
})

/**
 * The web: under `make app-start` Vite's dev server, which Alchemy's `AWS.Website.EffectUI`
 * starts (`runtime/apps/web.app.ts`), or `bun run dev` by hand, and whose server renders the page
 * from `app/server/main.ts`; on a deploy `vite build`, which the same resource runs and which writes
 * the client to `dist/client` and that entry's handler to `dist/server`.
 */
export default defineConfig({
  build: { outDir: 'dist/client' },
  plugins: [
    tailwindcss(),
    plugin({ entry: '/app/server/main.ts', serverOutDir: 'dist/server' }),
    reloadOnServerSave,
  ],
  server: listen,
})
