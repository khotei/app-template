import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { ChatPolicy } from '#ui-learning/api/chat-policy'
import { RunActiveError } from '#ui-learning/api/chat.model'

describe('ChatPolicy.ensureNoActiveRun', () => {
  it.effect('refuses an ask while the last Run is active', () =>
    Effect.gen(function* () {
      const refusal = yield* Effect.flip(
        ChatPolicy.ensureNoActiveRun('c1', [{ endsAt: 0 }, { endsAt: 1000 }], 999),
      )

      const encode = Schema.encodeEffect(RunActiveError)
      assert.deepStrictEqual(
        yield* encode(refusal),
        yield* encode(new RunActiveError({ chatId: 'c1' })),
      )
    }),
  )

  it.effect.each([
    { name: 'its last Run has ended', runs: [{ endsAt: 1000 }] },
    { name: 'it has no Run', runs: [] },
  ])('takes an ask when $name', ({ runs }) => ChatPolicy.ensureNoActiveRun('c1', runs, 1000))
})
