import { Deferred, Effect, Fiber } from 'effect'

/**
 * A pause for a call a test scripts: `hold` signals `reached`, then waits for `release`, so a test
 * acts while a flow waits on that call.
 */
export function holdCall() {
  const reached = Deferred.makeUnsafe<void>()
  const released = Deferred.makeUnsafe<void>()
  return {
    hold: Deferred.succeed(reached, undefined).pipe(Effect.andThen(Deferred.await(released))),
    reached: Deferred.await(reached),
    release: Deferred.succeed(released, undefined),
  }
}

/**
 * Runs `flow`, interrupts it while `held` holds its call, then releases the call and waits for the
 * interrupt to end, so a case reads what `flow` left once it stopped.
 *
 * The interrupt starts at once: it must be asked before the release, or the flow runs on past the
 * call it was held in.
 */
export const interruptWhileHeld = <R>(
  held: ReturnType<typeof holdCall>,
  flow: Effect.Effect<unknown, unknown, R>,
) =>
  Effect.gen(function* () {
    const running = yield* Effect.forkChild(flow)
    yield* held.reached
    const interrupting = yield* Fiber.interrupt(running).pipe(
      Effect.forkChild({ startImmediately: true }),
    )
    yield* held.release
    yield* Fiber.join(interrupting)
  })
