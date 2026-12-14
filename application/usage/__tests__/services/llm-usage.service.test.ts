import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Ref, type Types } from 'effect'

import { UserId } from '@app-template/application/user/model'
import type { LlmUsageColumns } from '@app-template/kernel/data'
import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsagePurpose } from '#usage/domain/llm-usage.model'
import { type LlmUsageCreate, LlmUsageService } from '#usage/services/llm-usage.service'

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

/** A price of each kind of token apart from the others. */
const price = {
  inputNanousd: 2_000,
  cacheWriteNanousd: 2_500,
  cacheReadNanousd: 100,
  outputNanousd: 10_000,
}

/** A request's usage, and the row it is stored as but for its id and time. */
const usages: ReadonlyArray<{
  readonly name: string
  readonly usage: LlmUsageCreate
  readonly row: Types.Simplify<Omit<LlmUsageColumns, 'id' | 'createdAt'>>
}> = [
  {
    name: 'an answered request at its exact cost',
    usage: {
      _tag: 'Answered',
      userId: user,
      purpose: LlmUsagePurpose.make('reply'),
      model: 'claude-sonnet-5-5',
      outcome: 'end_turn',
      inputTokens: 10,
      cacheWriteTokens: 20,
      cacheReadTokens: 100,
      outputTokens: 5,
    },
    row: {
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
    },
  },
  {
    name: 'an unanswered request as an estimated timeout',
    usage: {
      _tag: 'Unanswered',
      userId: user,
      purpose: LlmUsagePurpose.make('title'),
      model: 'claude-haiku-5-5',
      bytes: 40,
      maxTokens: 8,
    },
    row: {
      userId: user,
      purpose: LlmUsagePurpose.make('title'),
      model: 'claude-haiku-5-5',
      outcome: 'timeout',
      inputTokens: 0,
      cacheWriteTokens: 0,
      cacheReadTokens: 0,
      outputTokens: 0,
      costNanousd: 160_000,
      costEstimated: true,
    },
  },
]

describe('LlmUsageService', () => {
  // The id's random bits come from `globalThis.crypto`, past any `SecureRandom` a test provides,
  // so the case asserts its form, not its value.
  it.effect.each(usages)('create inserts $name', ({ usage, row }) => {
    const inserts = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
    return Effect.gen(function* () {
      const service = yield* LlmUsageService

      const created = yield* service.create(usage, price)

      assert.isTrue(isUuidV7(created.id))
      assert.deepStrictEqual(yield* Ref.get(inserts), [
        { id: created.id, ...row, createdAt: DateTime.toDateUtc(epoch) },
      ])
    }).pipe(Effect.provide(llmUsageServiceOver(inserts)))
  })
})
