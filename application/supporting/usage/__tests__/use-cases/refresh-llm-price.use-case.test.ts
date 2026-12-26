import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Exit, Layer, Predicate, Ref, Result } from 'effect'

import { DbTransaction } from '@app-template/packages/db'
import { epoch, isUuidV7 } from '@app-template/packages/testing'

import { haiku, sonnet, storedHaiku, storedSonnet } from '#testing/usage/llm-price.test-fixture'
import { type LlmModelPrice, LlmPrice } from '#usage/domain/llm-price/llm-price.model'
import { LlmPricePageClient } from '#usage/infra/adapters/llm-price-page.client'
import { LlmPriceRepository } from '#usage/infra/data/llm-price.repository'
import { RefreshLlmPriceUseCase } from '#usage/use-cases/refresh-llm-price.use-case'

/** Haiku's price as stored, at an older output price. */
const olderHaiku = new LlmPrice({ ...storedHaiku, outputNanousd: 400 })
/** Sonnet's, likewise. */
const olderSonnet = new LlmPrice({ ...storedSonnet, outputNanousd: 9_000 })

/**
 * A recorder standing in for `LlmPriceRepository` over the prices `stored`: it keeps each price an
 * insert or an update is handed, an insert answering it, an update with `epoch` as its `updatedAt`.
 */
function recordLlmPriceWrites(stored: ReadonlyArray<LlmPrice>) {
  const inserts = Ref.makeUnsafe<ReadonlyArray<LlmPrice>>([])
  const updates = Ref.makeUnsafe<ReadonlyArray<LlmPrice>>([])

  const updateOne = (price: LlmPrice) =>
    Ref.update(updates, (all) => Arr.append(all, price)).pipe(
      Effect.as(new LlmPrice({ ...price, updatedAt: epoch })),
    )

  function update(price: LlmPrice): Effect.Effect<LlmPrice>
  function update(prices: ReadonlyArray<LlmPrice>): Effect.Effect<ReadonlyArray<LlmPrice>>
  function update(
    given: LlmPrice | ReadonlyArray<LlmPrice>,
  ): Effect.Effect<LlmPrice | ReadonlyArray<LlmPrice>> {
    return Predicate.hasProperty(given, 'id')
      ? updateOne(given)
      : Effect.forEach(given, (price) => updateOne(price), { concurrency: 1 })
  }

  return {
    inserts: Ref.get(inserts),
    mock: {
      insert: <G extends LlmPrice | ReadonlyArray<LlmPrice>>(given: G) =>
        Ref.update(inserts, (all) => Arr.appendAll(all, Arr.ensure<LlmPrice>(given))).pipe(
          Effect.as(given),
        ),
      select: Effect.succeed(stored),
      update,
    },
    updates: Ref.get(updates),
  }
}

const layerRefreshLlmPriceUseCaseTest = (
  prices: Layer.PartialEffectful<LlmPriceRepository['Service']>,
  read: Effect.Effect<ReadonlyArray<LlmModelPrice>>,
  transaction = DbTransaction.layerTest,
) =>
  RefreshLlmPriceUseCase.layerNoDeps.pipe(
    Layer.provide([
      Layer.mock(LlmPriceRepository, prices),
      Layer.mock(LlmPricePageClient, { read }),
      transaction,
    ]),
  )

const refresh = Effect.fnUntraced(function* () {
  const refreshes = yield* RefreshLlmPriceUseCase
  return yield* refreshes.refresh
})

describe('RefreshLlmPriceUseCase', () => {
  describe('refresh', () => {
    it.effect(
      'creates the price of a model with none, updates one that differs, and returns both',
      () => {
        const prices = recordLlmPriceWrites([olderHaiku])
        return Effect.gen(function* () {
          const refreshed = yield* refresh()

          const created = yield* prices.inserts
          assert.isTrue(Arr.every(created, ({ id }) => isUuidV7(id)))
          assert.deepStrictEqual(
            created,
            Arr.map(
              created,
              ({ id }) => new LlmPrice({ ...sonnet, createdAt: epoch, id, updatedAt: epoch }),
            ),
          )
          assert.lengthOf(created, 1)
          assert.deepStrictEqual(yield* prices.updates, [storedHaiku])
          assert.deepStrictEqual(refreshed, {
            created,
            updated: [new LlmPrice({ ...storedHaiku, updatedAt: epoch })],
          })
        }).pipe(
          Effect.provide(
            layerRefreshLlmPriceUseCaseTest(prices.mock, Effect.succeed([sonnet, haiku])),
          ),
        )
      },
    )

    it.effect('creates the price of every model with none, each under an id of its own', () => {
      const prices = recordLlmPriceWrites([])
      return Effect.gen(function* () {
        yield* refresh()

        const created = yield* prices.inserts
        assert.deepStrictEqual(
          Arr.map(created, ({ model }) => model),
          [sonnet.model, haiku.model],
        )
        assert.lengthOf(Arr.dedupe(Arr.map(created, ({ id }) => id)), 2)
      }).pipe(
        Effect.provide(
          layerRefreshLlmPriceUseCaseTest(prices.mock, Effect.succeed([sonnet, haiku])),
        ),
      )
    })

    it.effect('updates the price of every model that differs', () => {
      const prices = recordLlmPriceWrites([olderHaiku, olderSonnet])
      return Effect.gen(function* () {
        yield* refresh()

        assert.deepStrictEqual(yield* prices.updates, [storedSonnet, storedHaiku])
        assert.deepStrictEqual(yield* prices.inserts, [])
      }).pipe(
        Effect.provide(
          layerRefreshLlmPriceUseCaseTest(prices.mock, Effect.succeed([sonnet, haiku])),
        ),
      )
    })

    it.effect('writes nothing when no listed price differs', () => {
      const prices = recordLlmPriceWrites([storedSonnet, storedHaiku])
      return Effect.gen(function* () {
        const refreshed = yield* refresh()

        assert.deepStrictEqual(refreshed, { created: [], updated: [] })
        assert.deepStrictEqual(yield* prices.inserts, [])
        assert.deepStrictEqual(yield* prices.updates, [])
      }).pipe(
        Effect.provide(
          layerRefreshLlmPriceUseCaseTest(prices.mock, Effect.succeed([sonnet, haiku])),
        ),
      )
    })

    it.effect('reads the page before its transaction opens', () => {
      const calls = Ref.makeUnsafe<ReadonlyArray<string>>([])
      const record = (call: string) => Ref.update(calls, (all) => Arr.append(all, call))
      return Effect.gen(function* () {
        yield* refresh()

        assert.deepStrictEqual(yield* Ref.get(calls), [
          'page read',
          'transaction', // at its open
          'transaction', // at its close
        ])
      }).pipe(
        Effect.provide(
          layerRefreshLlmPriceUseCaseTest(
            recordLlmPriceWrites([]).mock,
            record('page read').pipe(Effect.as([sonnet, haiku])),
            DbTransaction.layerTestAround(record('transaction')),
          ),
        ),
      )
    })

    it.effect('reads no stored price and writes none when the page cannot be read', () =>
      Effect.gen(function* () {
        const exit = yield* refresh().pipe(Effect.exit)

        assert.deepStrictEqual(Exit.findDefect(exit), Result.succeed('the page is gone'))
      }).pipe(Effect.provide(layerRefreshLlmPriceUseCaseTest({}, Effect.die('the page is gone')))),
    )
  })
})
