import { assert, describe, it } from '@effect/vitest'
import * as Output from 'alchemy/Output'
import * as State from 'alchemy/State'
import { Effect, Exit, Result } from 'effect'

import { StackOutput } from '#runtime/common/stack-output'

/** Evaluates an Output of `value` through `ensureDefined`, over a state of its own. */
const evaluate = <A>(value: A | undefined) =>
  Output.evaluate(Output.literal(value).pipe(StackOutput.ensureDefined('the api URL')), {}).pipe(
    Effect.provide(State.inMemoryState()),
  )

describe('StackOutput.ensureDefined', () => {
  it.effect.fails('dies naming what is missing', () =>
    Effect.gen(function* () {
      const exit = yield* evaluate<string>(undefined).pipe(Effect.exit)

      assert.deepStrictEqual(Exit.findDefect(exit), Result.succeed('the api URL is missing'))
    }),
  )

  it.effect.fails('passes a value that is set', () =>
    Effect.gen(function* () {
      const url = yield* evaluate('https://x')

      assert.strictEqual(url, 'https://x')
    }),
  )
})
