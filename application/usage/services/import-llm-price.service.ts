import { Array as Arr, Context, Effect, Layer } from 'effect'

import { Transaction } from '@app-template/packages/db'

import type { LlmPrice } from '#usage/domain/llm-price.model'
import { LlmPricePolicy } from '#usage/domain/llm-price-policy'
import { LlmPriceService } from '#usage/services/llm-price.service'

export class ImportLlmPriceService extends Context.Service<
  ImportLlmPriceService,
  {
    /**
     * Stores each of `prices`, in order, whose model has no price yet or a price it changes, the
     * ones stored before it included, and returns those it stored.
     */
    readonly import: (
      prices: ReadonlyArray<typeof LlmPrice.jsonCreate.Type>,
    ) => Effect.Effect<ReadonlyArray<LlmPrice>>
  }
>()('@app-template/application/usage/services/ImportLlmPriceService', {
  make: Effect.gen(function* () {
    const llmPrices = yield* LlmPriceService
    const transaction = yield* Transaction

    const importPrices = Effect.fn('ImportLlmPriceService.import')(
      function* (prices: ReadonlyArray<typeof LlmPrice.jsonCreate.Type>) {
        // One price after another, so each is compared with the rows the ones before it stored.
        const stored = yield* Effect.forEach(prices, (price) =>
          llmPrices.create(price).pipe(
            Effect.when(
              llmPrices.getOne({ model: price.model }).pipe(
                Effect.map((newest) => LlmPricePolicy.isChanged(newest, price)),
                // A model with no price yet takes this one as its first.
                Effect.catchTag('LlmPriceNotFoundError', () => Effect.succeed(true)),
              ),
            ),
          ),
        )
        return Arr.getSomes(stored)
      },
      (imported) => transaction.run(imported),
    )

    return { import: importPrices }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([LlmPriceService.layer, Transaction.layer]),
  )
}
