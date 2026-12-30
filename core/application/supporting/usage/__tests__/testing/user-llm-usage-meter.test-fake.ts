import { Effect, Layer } from 'effect'
import { Spy } from 'effect/testing'

import { ranWith } from '@app-template/packages/testing'

import { UserLlmUsageMeter, type UserLlmUsageOwner } from '#usage/services/user-llm-usage-meter'

/**
 * A recorder standing in for `UserLlmUsageMeter`: keeps each owner a caller billed with the answer
 * of the calls it wrapped, so a case sees which call was billed to whom; it records no request.
 */
export function recordBilledOwners() {
  const billed = Spy.effect(
    (_billed: { readonly owner: UserLlmUsageOwner; readonly answer: unknown }) => Effect.void,
  )
  const layer = Layer.succeed(
    UserLlmUsageMeter,
    UserLlmUsageMeter.of({
      billTo: (owner) => (calls) => calls.pipe(Effect.tap((answer) => billed({ answer, owner }))),
    }),
  )
  return { billed: ranWith(billed), layer }
}
