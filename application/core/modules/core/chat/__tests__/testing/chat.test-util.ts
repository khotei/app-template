import { Array as Arr, Deferred, Effect, Fiber } from 'effect'

import type { Run } from '@app-template/domain/chat'

import type { recordRunWrites } from '#testing/chat/chat-repository.test-fake'

/**
 * A helper: a pause for a call a test scripts; `hold` signals `reached`, then waits for `release`,
 * so a test acts while a flow waits on that call.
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
 * A helper: runs `flow`, interrupts it while `held` holds its call, then releases the call and
 * waits for the interrupt to end, so a case reads what `flow` left once it stopped.
 *
 * The interrupt starts at once: it must be asked before the release, or the flow runs on past the
 * call it was held in.
 */
export const interruptWhileHeld = Effect.fnUntraced(function* <R>(
  held: ReturnType<typeof holdCall>,
  flow: Effect.Effect<unknown, unknown, R>,
) {
  const running = yield* Effect.forkChild(flow)
  yield* held.reached
  const interrupting = yield* Fiber.interrupt(running).pipe(
    Effect.forkChild({ startImmediately: true }),
  )
  yield* held.release
  yield* Fiber.join(interrupting)
})

/** A helper: each Run update of `updates` as the statuses its guard reads, then the one it writes. */
export const runMoves = (updates: Effect.Success<ReturnType<typeof recordRunWrites>['updates']>) =>
  Arr.map(updates, ({ run, where }) => `${Arr.join(where?.status ?? [], ' | ')} → ${run.status}`)

/** A helper: the fields of the events sent for `run`; `ChatInitialized` takes all but `runId`. */
export const idsOf = (run: Run) => ({
  chatId: run.chatId,
  messageId: run.userMessageId,
  runId: run.id,
  userId: run.userId,
})
