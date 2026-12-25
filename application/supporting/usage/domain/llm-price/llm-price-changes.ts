import { Array as Arr, Option, pipe, Result, Schema } from 'effect'

import {
  type LlmModelPrice,
  type LlmPrice,
  LlmTokenPrices,
} from '#usage/domain/llm-price/llm-price.model'

/** The listed prices the stored ones do not hold, a changed one beside the price it replaces. */
export interface LlmPriceDiff {
  readonly added: ReadonlyArray<LlmModelPrice>
  readonly changed: ReadonlyArray<readonly [listed: LlmModelPrice, stored: LlmPrice]>
}

/** Two prices of one model, compared by its text, as a row stores it. */
const isSamePrice = Schema.toEquivalence(
  Schema.Struct({ model: Schema.String, ...LlmTokenPrices.fields }),
)

/** What a list of prices changes of the stored ones. */
export class LlmPriceChanges {
  /**
   * What the listed `prices` change of the `current` ones: the price of a model none of them
   * names is added, one that differs in any of its four token prices is changed, an equal one is
   * left out.
   */
  static readonly diff = (
    prices: ReadonlyArray<LlmModelPrice>,
    current: ReadonlyArray<LlmPrice>,
  ): LlmPriceDiff => {
    const [changed, added] = pipe(
      prices,
      Arr.filter((price) => !Arr.some(current, (row) => isSamePrice(price, row))),
      Arr.partition((price) =>
        Arr.findFirst(current, (row) => row.model === price.model).pipe(
          Option.map((row) => [price, row] as const),
          Result.fromOption(() => price),
        ),
      ),
    )
    return { added, changed }
  }
}
