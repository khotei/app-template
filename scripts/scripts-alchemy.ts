import { runInForeground } from '#scripts/scripts-foreground'

/** A stage's stacks, each by the file that declares it, as Alchemy's CLI takes it. */
export const alchemyStacks = {
  app: ['-c', 'runtime/app.stack.ts'],
  e2e: ['-c', 'runtime/e2e.stack.ts'],
} as const

/**
 * Runs one command of Alchemy's CLI on `stage`. At the root, where it runs, the state of every
 * stage lands in `.alchemy/`, the CLI loads the root `.env` itself, and `alchemy dev` reloads on a
 * save of any file the stack imports, `apps/` included.
 *
 * The stage goes as one `--stage=<stage>` token, so Alchemy checks it as a name even when it
 * reads as a flag: a separate `-h` would print the help and exit 0.
 */
export const runAlchemy = (args: ReadonlyArray<string>, stage: string) =>
  runInForeground('bun', [
    '--bun',
    'runtime/node_modules/.bin/alchemy',
    ...args,
    `--stage=${stage}`,
  ])
