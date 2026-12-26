import { defineConfig } from 'vite'

import { DevToolsVite } from '@effect/ui-devtools/node'
import { Option } from 'effect'
import { plugin } from 'effect/ui/html/HtmlServerVite'

import { devToolsPort } from '#ui-learning/vite.config'

/** The lesson's own dev server: a request that Vite has no file for goes to `server/main.ts`. */
export default defineConfig({
  plugins: [
    plugin({ entry: '/server/main.ts' }),
    DevToolsVite.plugin({ port: Option.getOrUndefined(devToolsPort) }),
  ],
})
