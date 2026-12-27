import { type ConfigEnv, defineConfig, type Plugin, type ServerOptions } from 'vite'

import { Config, ConfigProvider, Effect, Option } from 'effect'
import { plugin } from 'effect/ui/html/HtmlServerVite'

import { apiRoute } from '@app-template/packages/ui'
import { WebEnv } from '@app-template/packages/ui/config'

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

/**
 * The api's address under `make app-start`, its process's or its Function URL, which the stack
 * hands Vite's dev server as it starts it (`runtime/apps/web.app.ts`), or `.alchemy/app.env` a
 * start by hand (`bun run dev`); `vite build` reads none. Missing, it fails with how to get it: Bun
 * passes a missing `--env-file` over without a word.
 */
const apiProxyUrl = WebEnv.config.API_PROXY_URL.pipe(
  Config.orElse((error) =>
    Config.fail(
      new ConfigProvider.SourceError({
        message: `${error.message}: the stack writes it to .alchemy/app.env; run make app-start MODE=local (or make app-start) on the tree's stage first`,
      }),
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
const webPort = Effect.runSync(WebEnv.config.WEB_PORT)

const listen = Option.match(webPort, {
  onNone: () => ({}),
  onSome: (port) => ({ port, strictPort: true }),
})

/**
 * The page's calls of the api on its own origin, sent on to the api without the prefix, as the
 * web's CloudFront `Router` does on a deploy.
 *
 * WORKAROUND(alchemy-run/alchemy#4082, alchemy-run/alchemy#2197): not that Router on floci, whose
 * edge answers 502 for an origin floci runs and keeps only the last `Set-Cookie` of a response;
 * the proxy goes, with `WebDev` of `runtime/apps/web.app.ts`, once that edge reaches its origins
 * and keeps every `Set-Cookie`.
 *
 * The key is the route's regular expression: Vite takes one that opens with `^` as such and any
 * other as a bare prefix, which would send `/apis` too, where the Router takes only the prefix's
 * own path and those below it.
 */
const buildApiProxy = (target: string) => ({
  [apiRoute.match]: {
    // floci routes a Function URL by its host, so the request carries the target's.
    changeOrigin: true,
    rewrite: (path: string) =>
      path.replace(new RegExp(apiRoute.rewrite.regex), apiRoute.rewrite.to),
    target,
  },
})

/**
 * The dev server's options by Vite's command: its port and the api's proxy under `serve`, Vite's
 * defaults under `build`. Each row is a function, so `vite build` never reads the api's address.
 */
const serverByCommand = {
  build: () => ({}),
  serve: () => ({ ...listen, proxy: buildApiProxy(Effect.runSync(apiProxyUrl)) }),
} as const satisfies Record<ConfigEnv['command'], () => ServerOptions>

/**
 * The web: under `make app-start` Vite's dev server, which Alchemy's `AWS.Website.EffectUI`
 * starts (`runtime/apps/web.app.ts`), or `bun run dev` by hand, and whose server renders the page from `server/main.ts`; on a
 * deploy `vite build`, which the same resource runs and which writes the client to `dist/client`
 * and that entry's handler to `dist/server`.
 */
export default defineConfig(({ command }) => ({
  build: { outDir: 'dist/client' },
  plugins: [plugin({ entry: '/server/main.ts', serverOutDir: 'dist/server' }), reloadOnServerSave],
  server: serverByCommand[command](),
}))
