import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Ref } from 'effect'

import { UserId } from '@app-template/application/user/model'
import type { LlmUsageColumns } from '@app-template/kernel/data'
import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { type LlmUsage, LlmUsagePurpose } from '#usage/domain/llm-usage.model'
import { LlmUsageService } from '#usage/services/llm-usage.service'

/** The service over a repository whose `insert` appends each row to `inserts`. */
const llmUsageServiceOver = (inserts: Ref.Ref<ReadonlyArray<LlmUsageColumns>>) =>
  LlmUsageService.layerNoDeps.pipe(
    Layer.provide(
      Layer.mock(LlmUsageRepository, {
        insert: (row) => Ref.update(inserts, (all) => Arr.append(all, row)),
      }),
    ),
  )

const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

/** An answered request's usage, as its meter priced it. */
const usage: typeof LlmUsage.jsonCreate.Type = {
  userId: user,
  purpose: LlmUsagePurpose.make('reply'),
  model: 'claude-sonnet-5-5',
  outcome: 'end_turn',
  inputTokens: 10,
  cacheWriteTokens: 20,
  cacheReadTokens: 100,
  outputTokens: 5,
  costNanousd: 130_000,
  costEstimated: false,
}

describe('LlmUsageService', () => {
  // The id's random bits come from `globalThis.crypto`, past any `SecureRandom` a test provides,
  // so the case asserts its form, not its value.
  it.effect('create inserts the usage as its row', () => {
    const inserts = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
    return Effect.gen(function* () {
      const service = yield* LlmUsageService

      const created = yield* service.create(usage)

      assert.isTrue(isUuidV7(created.id))
      assert.deepStrictEqual(yield* Ref.get(inserts), [
        { id: created.id, ...usage, createdAt: DateTime.toDateUtc(epoch) },
      ])
    }).pipe(Effect.provide(llmUsageServiceOver(inserts)))
  })
})
