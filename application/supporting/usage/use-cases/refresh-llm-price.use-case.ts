import { Context, Effect, Layer } from 'effect'

import { DbTransaction } from '@app-template/packages/db'
import { SchemaModel } from '@app-template/packages/schema'

import { LlmPriceChanges } from '#usage/domain/llm-price/llm-price-changes'
import { LlmPrice } from '#usage/domain/llm-price/llm-price.model'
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
    readonly refresh: () => Effect.Effect<LlmPriceRefresh>
  }
>()('@app-template/application/supporting/usage/use-cases/RefreshLlmPriceUseCase', {
  make: Effect.gen(function* () {
    const prices = yield* LlmPriceRepository
    const page = yield* LlmPricePageClient
    const transaction = yield* DbTransaction

    // The page is read before the transaction opens, so no transaction waits on the network.
    const refresh = Effect.fn('RefreshLlmPriceUseCase.refresh')(function* () {
      const listed = yield* page.read()

      return yield* Effect.gen(function* () {
        const current = yield* prices.select()

        const { create, update } = LlmPriceChanges.diff(listed, current)
        const creations = yield* Effect.forEach(create, (price) =>
          SchemaModel.generateMinted(LlmPrice).pipe(
            Effect.map((minted) => new LlmPrice({ ...minted, ...price })),
          ),
        )

        const created = yield* prices.insert(creations)
        const updated = yield* prices.update(update)
        return { created, updated }
      }).pipe(transaction.run)
    })

    return { refresh }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  /**
   * Closed over its page client too, an adapter of this module that takes no setting, so a process
   * has nothing to pick; the shared `HttpClient` and `DatabaseClient` stay open.
   */
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([LlmPriceRepository.layer, DbTransaction.layer, LlmPricePageClient.layer]),
  )
}
