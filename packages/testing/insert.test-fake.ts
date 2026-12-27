import { Array as Arr, Effect } from 'effect'
import { Spy } from 'effect/testing'

import { ranWith } from '#testing/spy.test-util'

/** A recorder's insert: runs `before`, then keeps each record it is handed and answers them. */
export function recordInserts<I extends object>(before: Effect.Effect<void> = Effect.void) {
  const inserts = Spy.effect((_record: I) => Effect.void)
  return {
    insert: <G extends I | ReadonlyArray<I>>(given: G) =>
      before.pipe(
        Effect.andThen(
          Effect.forEach(Arr.ensure<I>(given), (record) => inserts(record), {
            concurrency: 1,
            discard: true,
          }),
        ),
        Effect.as(given),
      ),
    inserts: ranWith(inserts),
  }
}
