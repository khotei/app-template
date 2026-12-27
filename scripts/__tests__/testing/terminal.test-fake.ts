import { Array as Arr, type Cause, Effect, Layer, Option, Queue, Terminal } from 'effect'
import { TerminalCapabilities } from 'effect/cli'

const layerTerminalCapabilitiesTest = (canPrompt: boolean) =>
  Layer.succeed(TerminalCapabilities.TerminalCapabilities, {
    canAnimate: false,
    canColor: false,
    canPrompt,
  })

/**
 * A scripted sequence for the terminal: a person presses `keys` in order, each by its name (`y`,
 * `down`, `return`).
 */
export const layerTerminalTest = (keys: ReadonlyArray<string>) =>
  Layer.mergeAll(
    layerTerminalCapabilitiesTest(true),
    Layer.effect(
      Terminal.Terminal,
      Effect.gen(function* () {
        const input = yield* Queue.make<Terminal.UserInput, Cause.Done>()
        yield* Queue.offerAll(
          input,
          Arr.map(keys, (name) => ({
            input: Option.some(name),
            key: { ctrl: false, meta: false, name, shift: false },
          })),
        )
        return Terminal.make({
          columns: Effect.succeed(80),
          display: () => Effect.void,
          readInput: Effect.succeed(input),
          readLine: Effect.succeed(''),
          rows: Effect.succeed(24),
          size: Effect.die('a prompt reads no size'),
        })
      }),
    ),
  )

/**
 * A stub of the terminal's capabilities: no terminal, as under CI or a pipe, so nothing may be
 * asked.
 */
export const NoTerminalTest = layerTerminalCapabilitiesTest(false)
