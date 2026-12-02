import { Data, Effect, Runtime } from 'effect'
import { ChildProcess, ChildProcessSpawner } from 'effect/process'

/** A child that exited non-zero: its output is already on the terminal, so only its code passes on. */
export class ChildExitError extends Data.TaggedError('ChildExitError')<{
  readonly code: number
}> {
  override get [Runtime.errorExitCode]() {
    return this.code
  }

  override get [Runtime.errorReported]() {
    return false
  }
}

export const isSuccess = (code: ChildProcessSpawner.ExitCode) => code === 0

/**
 * Runs a program in the foreground, with `env` over this process's variables. It stays in this
 * process's group, so the terminal's Ctrl+C and its input reach it; on our interruption it gets
 * SIGINT, as Ctrl+C would send.
 */
export const runInForeground = Effect.fnUntraced(function* (
  command: string,
  args: ReadonlyArray<string>,
  { env }: { readonly env?: Record<string, string> } = {},
) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner

  yield* spawner
    .exitCode(
      ChildProcess.make(command, args, {
        stdin: 'inherit',
        stdout: 'inherit',
        stderr: 'inherit',
        detached: false,
        killSignal: 'SIGINT',
        extendEnv: true,
        env,
      }),
    )
    .pipe(Effect.filterOrFail(isSuccess, (code) => new ChildExitError({ code })))
})
