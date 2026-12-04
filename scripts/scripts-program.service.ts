import {
  Context,
  Data,
  Effect,
  Layer,
  type PlatformError,
  Runtime,
  String as Str,
  Stream,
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

const isSuccess = (code: ChildProcessSpawner.ExitCode) => code === 0

const ensureSuccess = <E>(exitCode: Effect.Effect<ChildProcessSpawner.ExitCode, E>) =>
  exitCode.pipe(
    Effect.filterOrFail(
      (code) => isSuccess(code),
      (code) => new ChildExitError({ code }),
    ),
  )

/** The programs a script runs: Alchemy's CLI, git, docker, make and the e2e run. */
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
    ) => Effect.Effect<void, ChildExitError | PlatformError.PlatformError>
    /**
     * What a program prints on its stdout, trimmed; its stderr reaches ours, and a non-zero exit
     * fails with its code, where a shell's `set -e` stops: an empty stdout would pass every refusal.
     */
    readonly read: (
      command: string,
      args: ReadonlyArray<string>,
    ) => Effect.Effect<string, ChildExitError | PlatformError.PlatformError>
    /** What a program prints on its stdout, trimmed; its stderr and exit code are dropped. */
    readonly readUnchecked: (
      command: string,
      args: ReadonlyArray<string>,
    ) => Effect.Effect<string, PlatformError.PlatformError>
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
            stdin: 'inherit',
            stdout: 'inherit',
            stderr: 'inherit',
            detached: false,
            killSignal: 'SIGINT',
            extendEnv: true,
            env,
          }),
        ),
      ensureSuccess,
      Effect.asVoid,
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

    const readUnchecked = Effect.fn('ProgramService.readUnchecked')(
      (command: string, args: ReadonlyArray<string>) =>
        spawner.string(ChildProcess.make(command, args)),
      Effect.map((printed) => Str.trim(printed)),
    )

    return { run, read, readUnchecked }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
