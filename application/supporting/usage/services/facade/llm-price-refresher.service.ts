import { Context, Effect, Layer } from 'effect'

import { DbTransaction } from '@app-template/packages/db'
import { SchemaModel } from '@app-template/packages/schema'

import { LlmPricePageClient } from '#usage/adapters/llm-price-page.client'
import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import { LlmPriceChanges } from '#usage/domain/llm-price/llm-price-changes'
import { LlmPrice } from '#usage/domain/llm-price/llm-price.model'

/** What a refresh of the prices wrote: the rows it created and those it updated. */
export interface LlmPriceRefresh {
  readonly created: ReadonlyArray<LlmPrice>
  readonly updated: ReadonlyArray<LlmPrice>
}

/** Keeps `llm_prices` at the prices Anthropic's pricing page lists. */
export class LlmPriceRefresher extends Context.Service<
  LlmPriceRefresher,
  {
    /**
     * Stores the prices the pricing page lists today: creates the row of a model with none,
     * updates one whose prices differ, and returns them; dies, writing nothing, when the page
     * cannot be read or another refresh stored one of them meanwhile.
     */
    readonly refresh: () => Effect.Effect<LlmPriceRefresh>
  }
>()('@app-template/application/supporting/usage/services/facade/LlmPriceRefresher', {
  make: Effect.gen(function* () {
    const prices = yield* LlmPriceRepository
    const page = yield* LlmPricePageClient
    const transaction = yield* DbTransaction

    /*
     * Both reads come before the transaction opens, so none waits on the network, and the stored
     * prices before the page, so a price another refresh stores after them is a lost race, which
     * no caller settles: the write finds its row changed, or its model with a row, and dies.
     */
    const refresh = Effect.fn('LlmPriceRefresher.refresh')(function* () {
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
