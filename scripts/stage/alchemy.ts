import { Effect } from 'effect'

import { ProgramService } from '#scripts/scripts-program.service'

/**
 * Runs one command of Alchemy's CLI on `stage`. At the root, where it runs, the state of every
 * stage lands in `.alchemy/`, the CLI loads the root `.env` itself, and `alchemy dev` reloads on a
 * save of any file the stack imports, `apps/` included.
 *
 * The stage goes as one `--stage=<stage>` token, so Alchemy checks it as a name even when it
 * reads as a flag: a separate `-h` would print the help and exit 0.
 */
export const runAlchemy = Effect.fnUntraced(function* (args: ReadonlyArray<string>, stage: string) {
  const programs = yield* ProgramService
  yield* programs.run('bun', [
    '--bun',
    'runtime/node_modules/.bin/alchemy',
    ...args,
    `--stage=${stage}`,
  ])
})
