import { defineConfig } from 'vite'

import { webPlugin } from '@app-template/ui-kernel/web-bootstrap/vite'
import { UiEnv } from '@app-template/ui-packages/config'

/**
 * The web: under `make app-start` Vite's dev server, which Alchemy's `AWS.Website.EffectUI`
 * starts (`runtime/apps/web.app.ts`), or `bun run dev` by hand, and whose server renders the page
 * from `app/server/main.ts`; on a deploy `vite build`, which the same resource runs and which writes
 * the client to `dist/client` and that entry's handler to `dist/server`.
 */
export default defineConfig({
  plugins: [webPlugin({ apiUrl: UiEnv.config.VITE_API_URL, port: UiEnv.config.WEB_PORT })],
})
