import { assert, describe, it } from '@effect/vitest'
import { Effect, Option, Ref } from 'effect'

import { runtimeOnly } from '#runtime/resources/runtime-only'

/** Runs `effect` as Alchemy's bundle does, its runtime flag set, and clears the flag after. */
const inBundle = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.acquireUseRelease(
    Effect.sync(() => {
      globalThis.__ALCHEMY_RUNTIME__ = true
    }),
    () => effect,
    () =>
      Effect.sync(() => {
        globalThis.__ALCHEMY_RUNTIME__ = undefined
      }),
  )

// The cases set and clear one global flag, so they run one after another.
describe('runtimeOnly', { concurrent: false }, () => {
  it.effect('runs nothing at the plan, where the source runs unbundled', () =>
    Effect.gen(function* () {
      const runs = yield* Ref.make(0)

      const result = yield* runtimeOnly(Ref.updateAndGet(runs, (n) => n + 1))

      assert.isTrue(Option.isNone(result))
      assert.strictEqual(yield* Ref.get(runs), 0)
    }),
  )

  it.effect('runs the effect where the bundle runs', () =>
    Effect.gen(function* () {
      const result = yield* runtimeOnly(Effect.succeed('built')).pipe(inBundle)

      assert.deepStrictEqual(result, Option.some('built'))
    }),
  )
})
