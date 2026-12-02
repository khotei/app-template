import { Effect, Layer, Ref, Sink, Stream } from 'effect'
import { ChildProcessSpawner } from 'effect/process'

/**
 * A spawner that runs nothing: it records each command's argv, in order, after the variables it
 * sets as a shell line writes them (`STAGE=<stage>`), and ends every child with `exitCode`.
 */
export const recordSpawner = Effect.fnUntraced(function* (exitCode = 0) {
  const calls = yield* Ref.make<ReadonlyArray<ReadonlyArray<string>>>([])

  const spawn: ChildProcessSpawner.ChildProcessSpawner['Service']['spawn'] = (command) =>
    command._tag === 'StandardCommand'
      ? Ref.update(calls, (argv) => [
          ...argv,
          [
            ...Object.entries(command.options.env ?? {}).map(([name, value]) => `${name}=${value}`),
            command.command,
            ...command.args.map(String),
          ],
        ]).pipe(
          Effect.as(
            ChildProcessSpawner.makeHandle({
              pid: ChildProcessSpawner.ProcessId(1),
              exitCode: Effect.succeed(ChildProcessSpawner.ExitCode(exitCode)),
              isRunning: Effect.succeed(false),
              kill: () => Effect.void,
              stdin: Sink.drain,
              stdout: Stream.empty,
              stderr: Stream.empty,
              all: Stream.empty,
              getInputFd: () => Sink.drain,
              getOutputFd: () => Stream.empty,
              unref: Effect.succeed(Effect.void),
            }),
          ),
        )
      : Effect.die('a piped command')

  return {
    calls: Ref.get(calls),
    layer: Layer.succeed(ChildProcessSpawner.ChildProcessSpawner, ChildProcessSpawner.make(spawn)),
  }
})
