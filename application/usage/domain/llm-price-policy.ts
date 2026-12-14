import { Array as Arr, pipe, Result, Schema, Struct } from 'effect'

import type { LlmModelPrices, LlmPriceFields } from '#usage/domain/llm-price.model'
import { LlmTokenPrices } from '#usage/domain/llm-price.model'

const isSamePrice = Schema.toEquivalence(LlmTokenPrices)

/** The rules of a language model's price. */
export class LlmPricePolicy {
  /**
   * What `prices` change of the `current` rows: a model with no row is created, a row whose four
   * token prices differ is updated to them, an equal one is left as it is.
   */
  static readonly buildChanges = (
    current: ReadonlyArray<LlmPriceFields>,
    prices: LlmModelPrices,
  ) => ({
    create: pipe(
      Struct.keys(prices),
      Arr.filterMap((model) =>
        Arr.some(current, (row) => row.model === model)
          ? Result.failVoid
          : Result.succeed({ model, ...prices[model] }),
      ),
    ),
    update: Arr.filterMap(current, (row) =>
      isSamePrice(row, prices[row.model])
        ? Result.failVoid
        : Result.succeed({ ...row, ...prices[row.model] }),
    ),
  })
}
