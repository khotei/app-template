import { Array as Arr, Effect, Layer, Predicate, Record as Rec, Ref, Sink, Stream } from 'effect'
import { type ChildProcess, ChildProcessSpawner } from 'effect/process'

/** What a child answers: the text it prints on its stdout, or the code it fails with. */
type Answer = string | { readonly exitCode: number }

/** One answer for every call, or a script, an answer a call. */
type Answers = Answer | ReadonlyArray<Answer>

const isScript = (answers: Answers): answers is ReadonlyArray<Answer> => Arr.isArray(answers)

/**
 * A recorder standing in for ChildProcessSpawner that runs nothing: it records each command's
 * argv, in order, after the variables it sets as a shell line writes them (`STAGE=<stage>`), and
 * answers it by what `answers` holds under its argv joined by spaces: one answer on every call, or
 * a script, whose end a further call dies past; a command `answers` leaves out prints nothing. A
 * child that prints, or nothing, ends with `exitCode`.
 */
export const recordSpawner = Effect.fnUntraced(function* (
  exitCode: number = 0,
  answers: Readonly<Record<string, Answers>> = {},
) {
  const calls = yield* Ref.make<ReadonlyArray<ReadonlyArray<string>>>([])

  const spawn = Effect.fnUntraced(function* (command: ChildProcess.Command) {
    if (command._tag !== 'StandardCommand') return yield* Effect.die('a piped command')
    const argv = [command.command, ...Arr.map(command.args, (arg) => String(arg))]
    const variables = Arr.map(
      Rec.toEntries(command.options.env ?? {}),
      ([name, value]) => `${name}=${String(value)}`,
    )
    const line = Arr.appendAll(variables, argv)
    const recorded = yield* Ref.getAndUpdate(calls, (lines) => Arr.append(lines, line))

    const answered = answers[Arr.join(argv, ' ')] ?? ''
    const turn = Arr.countBy(recorded, (other) => Arr.join(other, ' ') === Arr.join(line, ' '))
    const answer = isScript(answered) ? answered[turn] : answered
    if (answer === undefined)
      return yield* Effect.die(`a call past the script: ${Arr.join(line, ' ')}`)
    const printed = Stream.encodeText(Stream.make(Predicate.isString(answer) ? answer : ''))
    const code = ChildProcessSpawner.ExitCode(
      Predicate.isString(answer) ? exitCode : answer.exitCode,
    )

    return ChildProcessSpawner.makeHandle({
      all: printed,
      exitCode: Effect.succeed(code),
      exitStatus: Effect.succeed({ _tag: 'Exited', code }),
      getInputFd: () => Sink.drain,
      getOutputFd: () => Stream.empty,
      isRunning: Effect.succeed(false),
      kill: () => Effect.void,
      pid: ChildProcessSpawner.ProcessId(1),
      stderr: Stream.empty,
      stdin: Sink.drain,
      stdout: printed,
      unref: Effect.succeed(Effect.void),
    })
  })

  return {
    calls: Ref.get(calls),
    layer: Layer.succeed(ChildProcessSpawner.ChildProcessSpawner, ChildProcessSpawner.make(spawn)),
  }
})
