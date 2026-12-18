import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, DateTime, Effect, Exit, Layer, Number as Num, Ref, Result } from 'effect'

import type { LlmPriceColumns } from '@app-template/kernel/data'
import { DbTransaction } from '@app-template/packages/db'
import { epoch } from '@app-template/packages/testing'

import { LlmPricePageClient } from '#usage/adapters/llm-price-page.client'
import type { LlmPriceEntitySet } from '#usage/data/llm-price.entity'
import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import {
  type LlmModelPrice,
  LlmPrice,
  llmPriceDefaults,
} from '#usage/domain/llm-price/llm-price.model'
import { LlmPriceId } from '#usage/domain/llm-price/llm-price.util'
import { LlmPriceRefresher } from '#usage/services/facade/llm-price-refresher.service'
import { LlmPriceStore } from '#usage/services/llm-price/llm-price-store.service'

/** Sonnet's price, the page's. */
const sonnet = { model: 'claude-sonnet-5-5', ...llmPriceDefaults['claude-sonnet-5-5'] } as const

/** Haiku's price, the page's. */
const haiku = { model: 'claude-haiku-5-5', ...llmPriceDefaults['claude-haiku-5-5'] } as const

const storedAt = DateTime.makeUnsafe('2026-12-01T00:00:00.000Z')

/** A model's row as the table holds it, written at `storedAt`. */
const rowOf = (id: LlmPriceId, price: LlmModelPrice): LlmPriceColumns => ({
  ...price,
  id,
  createdAt: DateTime.toDateUtc(storedAt),
  updatedAt: DateTime.toDateUtc(storedAt),
})

const haikuId = LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e2')

const sonnetRow = rowOf(LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e1'), sonnet)

/** Haiku's row at an older output price. */
const olderHaikuRow = rowOf(haikuId, {
  ...haiku,
  outputNanousd: 400,
})

/** The refresh over the real price service, a repository that has only `prices`, and `page`. */
const refreshOver = (
  prices: Layer.PartialEffectful<LlmPriceRepository['Service']>,
  page: Layer.PartialEffectful<LlmPricePageClient['Service']>,
) =>
  LlmPriceRefresher.layerNoDeps.pipe(
    Layer.provide([
      LlmPriceStore.layerNoDeps.pipe(Layer.provide(Layer.mock(LlmPriceRepository, prices))),
      Layer.mock(LlmPricePageClient, page),
      DbTransaction.layerTest,
    ]),
  )

describe('LlmPriceRefresher.refresh', () => {
  it.effect("updates only the model whose stored prices differ from the page's", () => {
    const updates = Ref.makeUnsafe<
      ReadonlyArray<{ readonly set: LlmPriceEntitySet; readonly where: object }>
    >([])
    return Effect.gen(function* () {
      const service = yield* LlmPriceRefresher

      const refreshed = yield* service.refresh()

      assertEquals(refreshed.created, [])
      assertEquals(refreshed.updated, [
        new LlmPrice({
          ...haiku,
          id: haikuId,
          createdAt: storedAt,
          updatedAt: epoch,
        }),
      ])
      assert.deepStrictEqual(yield* Ref.get(updates), [
        {
          set: {
            id: haikuId,
            inputNanousd: 100,
            cacheWriteNanousd: 125,
            cacheReadNanousd: 10,
            outputNanousd: 500,
            updatedAt: DateTime.toDateUtc(epoch),
          },
          where: { model: 'claude-haiku-5-5' },
        },
      ])
    }).pipe(
      Effect.provide(
        refreshOver(
          {
            selectMany: () => Effect.succeed([sonnetRow, olderHaikuRow]),
            selectOne: () => Effect.succeedSome(olderHaikuRow),
            update: (set, where) => Ref.update(updates, (all) => Arr.append(all, { set, where })),
          },
          { read: () => Effect.succeed([sonnet, haiku]) },
        ),
      ),
    )
  })

  it.effect('leaves the row of a model the page no longer lists, as stored', () => {
    const writes = Ref.makeUnsafe(0)
    return Effect.gen(function* () {
      const service = yield* LlmPriceRefresher

      const refreshed = yield* service.refresh()

      assert.deepStrictEqual(refreshed, { created: [], updated: [] })
      assert.strictEqual(yield* Ref.get(writes), 0)
    }).pipe(
      Effect.provide(
        refreshOver(
          {
            selectMany: () =>
              Effect.succeed([
                sonnetRow,
                rowOf(haikuId, haiku),
                {
                  ...sonnetRow,
                  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e3'),
                  model: 'claude-opus-4-1',
                },
              ]),
            insert: () => Ref.update(writes, (count) => Num.increment(count)),
            update: () => Ref.update(writes, (count) => Num.increment(count)),
          },
          { read: () => Effect.succeed([sonnet, haiku]) },
        ),
      ),
    )
  })

  it.effect('writes nothing when the page cannot be read', () => {
    const writes = Ref.makeUnsafe(0)
    return Effect.gen(function* () {
      const service = yield* LlmPriceRefresher

      const exit = yield* service.refresh().pipe(Effect.exit)

      assert.deepStrictEqual(Exit.findDefect(exit), Result.succeed('the page is gone'))
      assert.strictEqual(yield* Ref.get(writes), 0)
    }).pipe(
      Effect.provide(
        refreshOver(
          {
            selectMany: () => Effect.succeed([]),
            insert: () => Ref.update(writes, (count) => Num.increment(count)),
            update: () => Ref.update(writes, (count) => Num.increment(count)),
          },
          { read: () => Effect.die('the page is gone') },
        ),
      ),
    )
  })
})
