import { Context, Effect, Layer } from 'effect'

import type { LlmPrice } from '#usage/domain/llm-price.model'
import { LlmPricePolicy } from '#usage/domain/llm-price-policy'
import { LlmPriceService } from '#usage/services/llm-price.service'

export class ImportLlmPriceService extends Context.Service<
  ImportLlmPriceService,
  {
    /**
     * Stores each of `prices` whose model has no price yet or a price it changes, and returns
     * those it stored.
     */
    readonly import: (
      prices: ReadonlyArray<typeof LlmPrice.jsonCreate.Type>,
    ) => Effect.Effect<ReadonlyArray<LlmPrice>>
  }
>()('@app-template/application/usage/services/ImportLlmPriceService', {
  make: Effect.gen(function* () {
    const llmPrices = yield* LlmPriceService

    const importPrices = Effect.fn('ImportLlmPriceService.import')(function* (
      prices: ReadonlyArray<typeof LlmPrice.jsonCreate.Type>,
    ) {
      const changed = yield* Effect.filter(prices, (price) =>
        llmPrices.getOne({ model: price.model }).pipe(
          Effect.map((newest) => LlmPricePolicy.isChanged(newest, price)),
          // A model with no price yet takes this one as its first.
          Effect.catchTag('LlmPriceNotFoundError', () => Effect.succeed(true)),
        ),
      )

      // No transaction: each price stands alone, and one a death left unstored the next import
      // stores, as its model's newest row still differs.
      return yield* Effect.forEach(changed, (price) => llmPrices.create(price))
    })

    return { import: importPrices }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmPriceService.layer))
}
