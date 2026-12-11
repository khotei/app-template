import { type Cause, Effect, Layer, Option, Queue, Terminal } from 'effect'
import { TerminalCapabilities } from 'effect/cli'

const capabilities = (canPrompt: boolean) =>
  Layer.succeed(TerminalCapabilities.TerminalCapabilities, {
    canColor: false,
    canAnimate: false,
    canPrompt,
  })

/** A terminal at which a person presses `keys` in order, each by its name (`y`, `down`, `return`). */
export const layerTerminalTest = (keys: ReadonlyArray<string>) =>
  Layer.mergeAll(
    capabilities(true),
    Layer.effect(
      Terminal.Terminal,
      Effect.gen(function* () {
        const input = yield* Queue.make<Terminal.UserInput, Cause.Done>()
        yield* Queue.offerAll(
          input,
          keys.map((name) => ({
            input: Option.some(name),
            key: { name, ctrl: false, meta: false, shift: false },
          })),
        )
        return Terminal.make({
          columns: Effect.succeed(80),
          rows: Effect.succeed(24),
          size: Effect.die('a prompt reads no size'),
          readLine: Effect.succeed(''),
          readInput: Effect.succeed(input),
          display: () => Effect.void,
        })
      }),
    ),
  )

/** No terminal, as under CI or a pipe: nothing may be asked. */
export const NoTerminalTest = capabilities(false)
