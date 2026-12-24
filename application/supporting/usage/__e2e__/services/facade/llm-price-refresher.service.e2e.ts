import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  DateTime,
  Deferred,
  Effect,
  Exit,
  Layer,
  Number as Num,
  Order,
  Ref,
} from 'effect'
import { TestClock } from 'effect/testing'

import { DatabaseClient, llmPrices } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { DbTransaction } from '@app-template/packages/db'

import { haiku, sonnet, storedHaiku, storedSonnet } from '#testing/usage/llm-price.test-fixture'
import { LlmPricePageClient } from '#usage/adapters/llm-price-page.client'
import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import { type LlmModelPrice, LlmPrice } from '#usage/domain/llm-price/llm-price.model'
import { LlmPriceRefresher } from '#usage/services/facade/llm-price-refresher.service'

/** Haiku's price past the column's `integer`, which Postgres refuses. */
const refusedHaiku = { ...haiku, outputNanousd: 3_000_000_000 }

/** Sonnet's price as stored, last changed a day after Haiku's. */
const laterSonnet = new LlmPrice({
  ...storedSonnet,
  updatedAt: DateTime.add(storedHaiku.updatedAt, { days: 1 }),
})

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
const refreshOver = (
  listed: ReadonlyArray<LlmModelPrice>,
  meanwhile: (prices: LlmPriceRepository['Service']) => Effect.Effect<unknown> = () => Effect.void,
) =>
  LlmPriceRefresher.layerNoDeps.pipe(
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

describe('LlmPriceRefresher', () => {
  describe('refresh', () => {
    it.effect('creates the price of every model with none', () =>
      Effect.gen(function* () {
        const refresher = yield* LlmPriceRefresher

        yield* refresher.refresh()

        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: haiku.inputNanousd, model: haiku.model },
          { inputNanousd: sonnet.inputNanousd, model: sonnet.model },
        ])
      }).pipe(Effect.provide(refreshOver([sonnet, haiku]))),
    )

    it.effect('updates every price that differs, each last changed at its own time', () =>
      Effect.gen(function* () {
        const refresher = yield* LlmPriceRefresher
        const prices = yield* LlmPriceRepository
        yield* prices.insert([storedHaiku, laterSonnet])

        yield* refresher.refresh()

        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: dearerHaiku.inputNanousd, model: haiku.model },
          { inputNanousd: dearerSonnet.inputNanousd, model: sonnet.model },
        ])
      }).pipe(Effect.provide(refreshOver([dearerSonnet, dearerHaiku]))),
    )

    it.effect('dies and stores no new price when Postgres refuses a changed one', () =>
      Effect.gen(function* () {
        const refresher = yield* LlmPriceRefresher
        const prices = yield* LlmPriceRepository
        yield* prices.insert(storedHaiku)

        const exit = yield* refresher.refresh().pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: storedHaiku.inputNanousd, model: haiku.model },
        ])
      }).pipe(Effect.provide(refreshOver([sonnet, refusedHaiku]))),
    )

    it.effect('dies and changes no price when a rival updates one while the page is read', () =>
      Effect.gen(function* () {
        const refresher = yield* LlmPriceRefresher
        const prices = yield* LlmPriceRepository
        yield* prices.insert([storedHaiku, storedSonnet])

        const exit = yield* refresher.refresh().pipe(Effect.exit)

        assert.isTrue(Exit.hasDies(exit))
        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: storedHaiku.inputNanousd, model: haiku.model },
          { inputNanousd: rivalSonnet.inputNanousd, model: sonnet.model },
        ])
      }).pipe(
        Effect.provide(
          refreshOver([dearerHaiku, dearerSonnet], (prices) => prices.update(rivalSonnet)),
        ),
      ),
    )

    it.effect(
      'dies and changes no price when a rival updates one at the time another was read',
      () =>
        Effect.gen(function* () {
          const refresher = yield* LlmPriceRefresher
          const prices = yield* LlmPriceRepository
          yield* prices.insert([storedHaiku, laterSonnet])
          yield* TestClock.setTime(DateTime.toEpochMillis(laterSonnet.updatedAt))

          const exit = yield* refresher.refresh().pipe(Effect.exit)

          assert.isTrue(Exit.hasDies(exit))
          assert.deepStrictEqual(yield* readInputPrices, [
            { inputNanousd: rivalHaiku.inputNanousd, model: haiku.model },
            { inputNanousd: laterSonnet.inputNanousd, model: sonnet.model },
          ])
        }).pipe(
          Effect.provide(
            refreshOver([dearerHaiku, dearerSonnet], (prices) => prices.update(rivalHaiku)),
          ),
        ),
    )

    it.effect.each([
      { listed: dearerSonnet, name: 'raise a stored price', stored: [storedSonnet] },
      { listed: sonnet, name: 'create a price', stored: [] },
    ])('of two at once that $name stores one and dies in the other', ({ listed, stored }) => {
      const second = holdForSecond()
      return Effect.gen(function* () {
        const refresher = yield* LlmPriceRefresher
        const prices = yield* LlmPriceRepository
        yield* prices.insert(stored)
        const refresh = refresher.refresh().pipe(
          Effect.as('stored'),
          Effect.catchDefect(() => Effect.succeed('died')),
        )

        const outcomes = yield* Effect.all([refresh, refresh], { concurrency: 'unbounded' })

        assert.deepStrictEqual(Arr.sort(outcomes, Order.String), ['died', 'stored'])
        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: listed.inputNanousd, model: sonnet.model },
        ])
      }).pipe(Effect.provide(refreshOver([listed], () => second)))
    })
  })
})
