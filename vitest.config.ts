import { configDefaults, defineConfig } from 'vitest/config'

const exclude = [...configDefaults.exclude, 'repos/**', '.claude/worktrees/**']
const sequence = { concurrent: true }

export default defineConfig({
  test: {
    /*
     * Native `import` in place of Vite's module runner, so a debugger shows each module as written,
     * its imports by their names. Neither `vi.mock` nor `import.meta.vitest` is used, which alone
     * need Vitest's loader; a relative import names its `.ts`, as Node's resolution wants.
     */
    experimental: { nodeLoader: false, viteModuleRunner: false },
    /*
     * What `--changed` runs every test for, as no import leads to it: each manifest but an
     * interface's (`application/ui/*`, `apps/web`) and the lockfile, the migrations and the web's `index.html`, which
     * tests read as files, and what starts the runs. Vitest adds its own config.
     */
    forceRerunTriggers: [
      `${import.meta.dirname}/{,*/,apps/!(web)/,{application/core,e2e}/*/}package.json`,
      `${import.meta.dirname}/{bun.lock,Makefile,.github/workflows/ci.yml}`,
      '**/kernel/data/migrations/**',
      '**/apps/web/index.html',
      '**/scripts/stage/**',
    ],
    projects: [
      { test: { exclude, include: ['**/__tests__/**/*.test.ts'], name: 'unit', sequence } },
      {
        test: {
          // The apps' SDK clients read credentials from the environment; floci accepts any.
          env: { AWS_ACCESS_KEY_ID: 'test', AWS_SECRET_ACCESS_KEY: 'test' },
          exclude,
          globalSetup: ['runtime/__tests__/testing/e2e/e2e.test-setup.ts'],
          include: ['**/__e2e__/**/*.e2e.ts', 'e2e/**/*.e2e.ts'],
          name: 'e2e',
          sequence,
          // Several trees' runs share one Docker VM, where a test's database can take past vitest's 5 s.
          testTimeout: 30_000,
        },
      },
    ],
  },
})
