import { Array as Arr, Effect, Layer, Record as Rec, Ref, Sink, Stream } from 'effect'
import { ChildProcessSpawner } from 'effect/process'

/**
 * A recorder standing in for ChildProcessSpawner that runs nothing: it records each command's
 * argv, in order, after the variables it sets as a shell line writes them (`STAGE=<stage>`),
 * prints on its stdout what `stdout` holds under its argv joined by spaces (nothing when it holds
 * none), and ends every child with `exitCode`.
 */
export const recordSpawner = Effect.fnUntraced(function* (
  exitCode: number = 0,
  stdout: Readonly<Record<string, string>> = {},
) {
  const calls = yield* Ref.make<ReadonlyArray<ReadonlyArray<string>>>([])

  const spawn: ChildProcessSpawner.ChildProcessSpawner['Service']['spawn'] = (command) => {
    if (command._tag !== 'StandardCommand') return Effect.die('a piped command')
    const argv = [command.command, ...command.args.map((arg) => String(arg))]
    const printed = Stream.encodeText(Stream.make(stdout[argv.join(' ')] ?? ''))

    const variables = Rec.toEntries(command.options.env ?? {}).map(
      ([name, value]) => `${name}=${String(value)}`,
    )
    const line = Arr.appendAll(variables, argv)

    return Ref.update(calls, (recorded) => Arr.append(recorded, line)).pipe(
      Effect.as(
        ChildProcessSpawner.makeHandle({
          all: printed,
          exitCode: Effect.succeed(ChildProcessSpawner.ExitCode(exitCode)),
          exitStatus: Effect.succeed({
            _tag: 'Exited',
            code: ChildProcessSpawner.ExitCode(exitCode),
          }),
          getInputFd: () => Sink.drain,
          getOutputFd: () => Stream.empty,
          isRunning: Effect.succeed(false),
          kill: () => Effect.void,
          pid: ChildProcessSpawner.ProcessId(1),
          stderr: Stream.empty,
          stdin: Sink.drain,
          stdout: printed,
          unref: Effect.succeed(Effect.void),
        }),
      ),
    )
  }

  return {
    calls: Ref.get(calls),
    layer: Layer.succeed(ChildProcessSpawner.ChildProcessSpawner, ChildProcessSpawner.make(spawn)),
  }
})
