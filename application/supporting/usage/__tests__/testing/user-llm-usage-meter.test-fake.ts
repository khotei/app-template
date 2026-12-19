import { Array as Arr, Effect, Layer, Ref } from 'effect'

import {
  UserLlmUsageMeter,
  type UserLlmUsageOwner,
} from '#usage/services/facade/user-llm-usage-meter.service'

/**
 * A recorder standing in for `UserLlmUsageMeter`: keeps each owner a caller billed with the answer
 * of the calls it wrapped, so a case sees which call was billed to whom; it records no request.
 */
export function recordBilledOwners() {
  const billed = Ref.makeUnsafe<
    ReadonlyArray<{ readonly owner: UserLlmUsageOwner; readonly answer: unknown }>
  >([])
  const layer = Layer.succeed(
    UserLlmUsageMeter,
    UserLlmUsageMeter.of({
      billTo: (owner) => (calls) =>
        calls.pipe(
          Effect.tap((answer) => Ref.update(billed, (all) => Arr.append(all, { answer, owner }))),
        ),
    }),
  )
  return { billed: Ref.get(billed), layer }
}
