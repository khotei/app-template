import { Effect, Fiber } from 'effect'
import { TestClock } from 'effect/testing'

/**
 * A helper: the answer to `call`. The api answers 400 ms later on the test's clock, so the clock
 * moves while the call waits.
 */
export const answered = Effect.fnUntraced(function* <A, E, R>(call: Effect.Effect<A, E, R>) {
  const fiber = yield* Effect.forkChild(call)
  yield* TestClock.adjust('400 millis')
  return yield* Fiber.join(fiber)
})
