import { runInForeground } from '#scripts/scripts-foreground'
import type { StageName } from '#scripts/scripts-stage'

/** A stage's stacks, each by the file that declares it, as Alchemy's CLI takes it. */
export const alchemyStacks = {
  app: ['-c', 'deployment/alchemy.run.ts'],
  e2e: ['-c', 'deployment/alchemy.e2e.ts'],
} as const

/**
 * Runs one command of Alchemy's CLI on `stage`. At the root, where it runs, the state of every
 * stage lands in `.alchemy/`, the CLI loads the root `.env` itself, and `alchemy dev` reloads on a
 * save of any file the stack imports, `apps/` included.
 */
export const runAlchemy = (args: ReadonlyArray<string>, stage: StageName) =>
  runInForeground('bun', [
    '--bun',
    'deployment/node_modules/.bin/alchemy',
    ...args,
    '--stage',
    stage,
  ])
