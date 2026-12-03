import { plugin } from 'effect/ui/html/HtmlServerVite'
import { defineConfig, type Plugin } from 'vite'

/**
 * Reloads the open page on a save of a module the server renders it from: Vite reloads it on a
 * save of the client's modules alone, while the plugin reimports the server's on the next request.
 */
const reloadOnServerSave: Plugin = {
  name: 'app-template:reload-on-server-save',
  hotUpdate({ modules, server }) {
    if (this.environment.name === 'ssr' && modules.length > 0)
      server.environments.client.hot.send({ type: 'full-reload' })
  },
}

/**
 * The web: under `vite dev` the server renders the page from `server/main.ts`; `vite build`, which
 * the web Lambda's build runs (`runtime/functions/web.function.ts`, which reads both folders),
 * writes the client to `dist/client` and that entry's handler to `dist/server`.
 */
export default defineConfig({
  plugins: [plugin({ entry: '/server/main.ts', serverOutDir: 'dist/server' }), reloadOnServerSave],
  build: { outDir: 'dist/client' },
})
