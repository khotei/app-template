import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Deferred, Effect, Exit, Layer, Number as Num, Order, Ref } from 'effect'

import { DatabaseClient, llmPrices } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { DbTransaction } from '@app-template/packages/db'
import { epoch } from '@app-template/packages/testing'

import { haiku, sonnet, storedHaiku, storedSonnet } from '#testing/usage/llm-price.test-fixture'
import { type LlmModelPrice, LlmPrice } from '#usage/domain/llm-price/llm-price.model'
import { LlmPricePageClient } from '#usage/infra/adapters/llm-price-page.client'
import { LlmPriceRepository } from '#usage/infra/data/llm-price.repository'
import { RefreshLlmPriceUseCase } from '#usage/use-cases/refresh-llm-price.use-case'

/** Haiku's price past the column's `integer`, which Postgres refuses. */
const refusedHaiku = { ...haiku, outputNanousd: 3_000_000_000 }

/** Sonnet's price as stored, last changed at the test clock's now, another time than Haiku's. */
const currentSonnet = new LlmPrice({ ...storedSonnet, updatedAt: epoch })

/** Both models' prices after a rise, and each as a rival refresh stores it. */
const dearerHaiku = { ...haiku, inputNanousd: 110 }
const dearerSonnet = { ...sonnet, inputNanousd: 2_010 }
const rivalHaiku = new LlmPrice({ ...storedHaiku, inputNanousd: 120 })
const rivalSonnet = new LlmPrice({ ...storedSonnet, inputNanousd: 2_020 })

/** The input price of each model with one stored, by model. */
const readInputPrices = Effect.gen(function* () {
  const db = yield* DatabaseClient
  return yield* db
    .select({ inputNanousd: llmPrices.inputNanousd, model: llmPrices.model })
    .from(llmPrices)
    .orderBy(llmPrices.model)
})

/** The refresh over Postgres and a page that lists `listed`, `meanwhile` run as it is read. */
const refreshLlmPriceUseCaseOver = (
  listed: ReadonlyArray<LlmModelPrice>,
  meanwhile: (prices: LlmPriceRepository['Service']) => Effect.Effect<unknown> = () => Effect.void,
) =>
  RefreshLlmPriceUseCase.layerNoDeps.pipe(
    Layer.provide([
      DbTransaction.layer,
      Layer.effect(
        LlmPricePageClient,
        Effect.gen(function* () {
          const prices = yield* LlmPriceRepository
          return { read: () => meanwhile(prices).pipe(Effect.as(listed)) }
        }),
      ),
    ]),
    Layer.provideMerge(LlmPriceRepository.layer),
    Layer.provideMerge(DatabaseClientTest),
  )

/** Holds a reader of the page until a second reads it too, so both have read the stored prices. */
function holdForSecond() {
  const readers = Ref.makeUnsafe(0)
  const second = Deferred.makeUnsafe<void>()
  return Ref.updateAndGet(readers, (count) => Num.increment(count)).pipe(
    Effect.flatMap((count) =>
      count < 2 ? Deferred.await(second) : Deferred.succeed(second, undefined),
    ),
  )
}

describe('RefreshLlmPriceUseCase', () => {
  describe('refresh', () => {
    it.effect('updates every price that differs, each last changed at its own time', () =>
      Effect.gen(function* () {
        const refreshes = yield* RefreshLlmPriceUseCase
        const prices = yield* LlmPriceRepository
        yield* prices.insert([storedHaiku, currentSonnet])

        yield* refreshes.refresh()

        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: dearerHaiku.inputNanousd, model: haiku.model },
          { inputNanousd: dearerSonnet.inputNanousd, model: sonnet.model },
        ])
      }).pipe(Effect.provide(refreshLlmPriceUseCaseOver([dearerSonnet, dearerHaiku]))),
    )

    it.effect('dies and stores no new price when Postgres refuses a changed one', () =>
      Effect.gen(function* () {
        const refreshes = yield* RefreshLlmPriceUseCase
        const prices = yield* LlmPriceRepository
        yield* prices.insert(storedHaiku)

        const exit = yield* refreshes.refresh().pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: storedHaiku.inputNanousd, model: haiku.model },
        ])
      }).pipe(Effect.provide(refreshLlmPriceUseCaseOver([sonnet, refusedHaiku]))),
    )

    it.effect('dies and changes no price when a rival updates one while the page is read', () =>
      Effect.gen(function* () {
        const refreshes = yield* RefreshLlmPriceUseCase
        const prices = yield* LlmPriceRepository
        yield* prices.insert([storedHaiku, storedSonnet])

        const exit = yield* refreshes.refresh().pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: storedHaiku.inputNanousd, model: haiku.model },
          { inputNanousd: rivalSonnet.inputNanousd, model: sonnet.model },
        ])
      }).pipe(
        Effect.provide(
          refreshLlmPriceUseCaseOver([dearerHaiku, dearerSonnet], (prices) =>
            prices.update(rivalSonnet),
          ),
        ),
      ),
    )

    it.effect(
      'dies and changes no price when a rival updates one at the time another was read',
      () =>
        Effect.gen(function* () {
          const refreshes = yield* RefreshLlmPriceUseCase
          const prices = yield* LlmPriceRepository
          yield* prices.insert([storedHaiku, currentSonnet])

          const exit = yield* refreshes.refresh().pipe(Effect.exit)

          assert.isTrue(Exit.hasDies(exit))
          assert.deepStrictEqual(yield* readInputPrices, [
            { inputNanousd: rivalHaiku.inputNanousd, model: haiku.model },
            { inputNanousd: currentSonnet.inputNanousd, model: sonnet.model },
          ])
        }).pipe(
          Effect.provide(
            refreshLlmPriceUseCaseOver([dearerHaiku, dearerSonnet], (prices) =>
              prices.update(rivalHaiku),
            ),
          ),
        ),
    )

    it.effect.each([
      { listed: dearerSonnet, name: 'raise a stored price', stored: [storedSonnet] },
      { listed: sonnet, name: 'create a price', stored: [] },
    ])('of two at once that $name stores one and dies in the other', ({ listed, stored }) => {
      const second = holdForSecond()
      return Effect.gen(function* () {
        const refreshes = yield* RefreshLlmPriceUseCase
        const prices = yield* LlmPriceRepository
        yield* prices.insert(stored)
        const refresh = refreshes.refresh().pipe(
          Effect.as('stored'),
          Effect.catchDefect(() => Effect.succeed('died')),
        )

        const outcomes = yield* Effect.all([refresh, refresh], { concurrency: 'unbounded' })

        assert.deepStrictEqual(Arr.sort(outcomes, Order.String), ['died', 'stored'])
        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: listed.inputNanousd, model: sonnet.model },
        ])
      }).pipe(Effect.provide(refreshLlmPriceUseCaseOver([listed], () => second)))
    })
  })
})
