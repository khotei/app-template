import { Context, Effect, Layer } from 'effect'

import { DbTransaction } from '@app-template/packages/db'

import { LlmPricePageClient } from '#usage/adapters/llm-price-page.client'
import { LlmPricePolicy } from '#usage/domain/llm-price/llm-price-policy'
import type { LlmPrice } from '#usage/domain/llm-price/llm-price.model'
import { LlmPriceStore } from '#usage/services/llm-price/llm-price-store.service'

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
     * cannot be read.
     */
    readonly refresh: () => Effect.Effect<LlmPriceRefresh>
  }
>()('@app-template/application/supporting/usage/services/facade/LlmPriceRefresher', {
  make: Effect.gen(function* () {
    const prices = yield* LlmPriceStore
    const page = yield* LlmPricePageClient
    const transaction = yield* DbTransaction

    // The page is read before the transaction opens, so no transaction waits on the network.
    const refresh = Effect.fn('LlmPriceRefresher.refresh')(function* () {
      const listed = yield* page.read()

      return yield* Effect.gen(function* () {
        const current = yield* prices.list()

        const { create, update } = LlmPricePolicy.diff(listed, current)

        const created = yield* prices.create(create)
        // A row gone between the list and its update is a lost race, which no caller settles.
        const updated = yield* prices.update(update).pipe(Effect.orDie)

        return { created, updated }
      }).pipe(transaction.run)
    })

    return { refresh }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([LlmPriceStore.layer, DbTransaction.layer, LlmPricePageClient.layer]),
  )
}
