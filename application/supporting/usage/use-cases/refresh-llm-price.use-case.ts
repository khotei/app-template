import { Array as Arr, Context, Effect, Layer } from 'effect'

import { DbTransaction } from '@app-template/core-packages/db'

import { LlmPriceChanges } from '#usage/domain/llm-price/llm-price-changes'
import { LlmPriceFactory } from '#usage/domain/llm-price/llm-price-factory'
import type { LlmPrice } from '#usage/domain/llm-price/llm-price.model'
import { LlmPricePageClient } from '#usage/infra/adapters/llm-price-page.client'
import { LlmPriceRepository } from '#usage/infra/data/llm-price.repository'

/** What a refresh of the prices wrote: the rows it created and those it updated. */
export interface LlmPriceRefresh {
  readonly created: ReadonlyArray<LlmPrice>
  readonly updated: ReadonlyArray<LlmPrice>
}

/** Keeps `llm_prices` at the prices Anthropic's pricing page lists. */
export class RefreshLlmPriceUseCase extends Context.Service<
  RefreshLlmPriceUseCase,
  {
    /**
     * Stores the prices the pricing page lists today: creates the row of a model with none,
     * updates one whose prices differ, and returns them; dies, writing nothing, when the page
     * cannot be read.
     */
    readonly refresh: Effect.Effect<LlmPriceRefresh>
  }
>()('@app-template/application/supporting/usage/use-cases/RefreshLlmPriceUseCase', {
  make: Effect.gen(function* () {
    const prices = yield* LlmPriceRepository
    const page = yield* LlmPricePageClient
    const transaction = yield* DbTransaction

    // The page is read before the transaction opens, so no transaction waits on the network.
    const refresh = Effect.gen(function* () {
      const listed = yield* page.read

      return yield* Effect.gen(function* () {
        const stored = yield* prices.select

        const { added, changed } = LlmPriceChanges.diff(listed, stored)
        const creations = yield* Effect.forEach(
          added,
          (price) =>
            LlmPriceFactory.generateFields.pipe(
              Effect.map((generated) => LlmPriceFactory.buildLlmPrice(price, generated)),
            ),
          { concurrency: 1 },
        )
        const updates = Arr.map(changed, ([price, row]) =>
          LlmPriceFactory.buildLlmPrice(price, row),
        )

        const created = yield* prices.insert(creations)
        const updated = yield* prices.update(updates)
        return { created, updated }
      }).pipe(transaction.run)
    }).pipe(Effect.withSpan('RefreshLlmPriceUseCase.refresh'))

    return { refresh }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([LlmPriceRepository.layer, DbTransaction.layer]),
  )
}
