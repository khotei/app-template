import { defineConfig } from 'vite'

import { DevToolsVite } from '@effect/ui-devtools/node'
import { Config, Effect, Option } from 'effect'

import { lessonFilesPlugin } from '#ui-learning/site/lesson-files-plugin'

/** The devtools server's port, the tree's own under `make ui-learning-dev`; absent, its default. */
const devToolsPort = Effect.runSync(Config.option(Config.Port('DEVTOOLS_PORT')))

/**
 * The page, the devtools button in its corner, the files the site shows of a lesson, and
 * `/__workbench/`, which shows each lesson's cases one at a time.
 */
export default defineConfig({
  plugins: [
    lessonFilesPlugin(),
    DevToolsVite.plugin({
      port: Option.getOrUndefined(devToolsPort),
      workbench: { cases: '/*/__tests__/testing/*.test-fixture.ts', setup: '/styles.css' },
    }),
  ],
})
