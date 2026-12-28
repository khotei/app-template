import { defineConfig } from 'vite'

import { Config, ConfigProvider, Effect } from 'effect'

import { webPlugin } from '@app-template/ui-kernel/web-bootstrap/vite'
import { UiEnv } from '@app-template/ui-packages/config'

/*
 * The api's address, which the page's client reads (`app/root/web-root.layer.ts`) and Vite bakes into
 * its code: read here so that a start or a build without it fails, with how to get it, and not the
 * page in the browser. Bun passes a missing `--env-file` over without a word.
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
 * The web: under `make app-start` Vite's dev server, which Alchemy's `AWS.Website.EffectUI`
 * starts (`runtime/apps/web.app.ts`), or `bun run dev` by hand, and whose server renders the page
 * from `app/bootstrap/server/main.ts`; on a deploy `vite build`, which the same resource runs and
 * which writes the client to `dist/client` and that entry's handler to `dist/server`.
 */
export default defineConfig({
  plugins: [
    webPlugin({
      entry: '/app/bootstrap/server/main.ts',
      outDir: 'dist/client',
      port: Effect.runSync(UiEnv.config.WEB_PORT),
      serverOutDir: 'dist/server',
    }),
  ],
})
