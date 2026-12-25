import { defineConfig } from 'vite'

import { DevToolsVite } from '@effect/ui-devtools/node'

/**
 * The page, the devtools button in its corner, and `/__workbench/`, which shows each lesson's
 * cases one at a time.
 */
export default defineConfig({
  plugins: [
    DevToolsVite.plugin({
      workbench: { cases: '/*/__tests__/testing/*.test-fixture.ts', setup: '/styles.css' },
    }),
  ],
})
