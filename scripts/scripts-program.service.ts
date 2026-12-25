import {
  Context,
  Data,
  Effect,
  Layer,
  type PlatformError,
  Runtime,
  Stream,
  String as Str,
} from 'effect'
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

/** How a program a script runs fails: it exits non-zero, or it does not start. */
export type ProgramError = ChildExitError | PlatformError.PlatformError

const isSuccess = (code: ChildProcessSpawner.ExitCode) => code === 0

const ensureSuccess = <E>(exitCode: Effect.Effect<ChildProcessSpawner.ExitCode, E>) =>
  exitCode.pipe(
    Effect.filterOrFail(
      (code) => isSuccess(code),
      (code) => new ChildExitError({ code }),
    ),
    Effect.asVoid,
  )

/** The programs a script runs: Alchemy's CLI, git, make and the e2e run. */
export class ProgramService extends Context.Service<
  ProgramService,
  {
    /**
     * Runs a program in the foreground, with `env` over this process's variables. It stays in
     * this process's group, so the terminal's Ctrl+C and its input reach it; on our interruption
     * it gets SIGINT, as Ctrl+C would send.
     */
    readonly run: (
      command: string,
      args: ReadonlyArray<string>,
      options?: { readonly env?: Record<string, string> },
    ) => Effect.Effect<void, ProgramError>
    /**
     * What a program prints on its stdout, trimmed; its stderr reaches ours, and a non-zero exit
     * fails with its code, where a shell's `set -e` stops: an empty stdout would pass every refusal.
     */
    readonly read: (
      command: string,
      args: ReadonlyArray<string>,
    ) => Effect.Effect<string, ProgramError>
  }
>()('@app-template/scripts/ProgramService', {
  make: Effect.gen(function* () {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner

    const run = Effect.fn('ProgramService.run')(
      (
        command: string,
        args: ReadonlyArray<string>,
        { env }: { readonly env?: Record<string, string> } = {},
      ) =>
        spawner.exitCode(
          ChildProcess.make(command, args, {
            detached: false,
            env,
            extendEnv: true,
            killSignal: 'SIGINT',
            stderr: 'inherit',
            stdin: 'inherit',
            stdout: 'inherit',
          }),
        ),
      ensureSuccess,
    )

    const read = Effect.fn('ProgramService.read')(function* (
      command: string,
      args: ReadonlyArray<string>,
    ) {
      const child = yield* spawner.spawn(ChildProcess.make(command, args, { stderr: 'inherit' }))
      const [printed] = yield* Effect.all(
        [Stream.mkString(Stream.decodeText(child.stdout)), ensureSuccess(child.exitCode)],
        { concurrency: 'unbounded' },
      )
      return Str.trim(printed)
    }, Effect.scoped)

    return { read, run }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
