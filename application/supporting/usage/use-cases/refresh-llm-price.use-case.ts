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
     * cannot be read or another refresh stored a price it writes meanwhile.
     */
    readonly refresh: () => Effect.Effect<LlmPriceRefresh>
  }
>()('@app-template/application/supporting/usage/use-cases/RefreshLlmPriceUseCase', {
  make: Effect.gen(function* () {
    const prices = yield* LlmPriceRepository
    const page = yield* LlmPricePageClient
    const transaction = yield* DbTransaction

    /*
     * Both reads come before the transaction opens, so none waits on the network, and the stored
     * prices before the page. Where another refresh stored a price this one writes meanwhile, the
     * write finds its row changed, or its model with a row, and dies: a lost race, which no caller
     * settles. A rival's change to a price found equal to the page waits for the next refresh.
     */
    const refresh = Effect.fn('RefreshLlmPriceUseCase.refresh')(function* () {
      const current = yield* prices.select()
      const listed = yield* page.read()

      const { create, update } = LlmPriceChanges.diff(listed, current)
      const creations = yield* Effect.forEach(create, (price) =>
        SchemaModel.generateMinted(LlmPrice).pipe(
          Effect.map((minted) => new LlmPrice({ ...minted, ...price })),
        ),
      )

      return yield* Effect.all({
        created: prices.insert(creations),
        /*
         * Each under its own time: under a list of them all, a price a rival changed at the very
         * time another holds would be written over.
         */
        updated: Effect.forEach(update, (price) =>
          prices.update(price, { updatedAt: [price.updatedAt] }),
        ),
      }).pipe(transaction.run)
    })

    return { refresh }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([LlmPriceRepository.layer, DbTransaction.layer, LlmPricePageClient.layer]),
  )
}
