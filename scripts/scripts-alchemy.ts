import { Data, Effect, Runtime } from 'effect'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'

import type { StageName } from '#scripts/scripts-stage'

/** A child that exited non-zero: its output is already on the terminal, so only its code passes on. */
export class AlchemyExitError extends Data.TaggedError('AlchemyExitError')<{
  readonly code: number
}> {
  override get [Runtime.errorExitCode]() {
    return this.code
  }

  override get [Runtime.errorReported]() {
    return false
  }
}

/**
 * Runs a program in the foreground. It stays in this process's group, so the terminal's Ctrl+C and
 * its input reach it; on our interruption it gets SIGINT, as Ctrl+C would send.
 */
const runInForeground = Effect.fnUntraced(function* (command: string, args: ReadonlyArray<string>) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner
  const code = yield* spawner.exitCode(
    ChildProcess.make(command, args, {
      stdin: 'inherit',
      stdout: 'inherit',
      stderr: 'inherit',
      detached: false,
      killSignal: 'SIGINT',
    }),
  )
  if (code !== 0) return yield* new AlchemyExitError({ code })
})

/** A stage's stacks, each by the file that declares it, as Alchemy's CLI takes it. */
export const alchemyStacks = {
  app: ['-c', 'deployment/alchemy.run.ts'],
  e2e: ['-c', 'deployment/alchemy.e2e.ts'],
} as const

/** Runs one command of Alchemy's CLI on `stage`, at the root, as the Makefile ran it. */
export const runAlchemy = (args: ReadonlyArray<string>, stage: StageName) =>
  runInForeground('bun', [
    '--bun',
    'deployment/node_modules/.bin/alchemy',
    ...args,
    '--stage',
    stage,
  ])
