import { Array as Arr, Option, pipe, Result, Schema } from 'effect'

import {
  type LlmModelPrice,
  LlmPrice,
  LlmTokenPrices,
} from '#usage/domain/llm-price/llm-price.model'

/** The writes that bring the stored prices to the listed ones, a new price still without its id. */
export interface LlmPriceDiff {
  readonly create: ReadonlyArray<LlmModelPrice>
  readonly update: ReadonlyArray<LlmPrice>
}

/** Two prices of one model, compared by its text, as a row stores it. */
const isSamePrice = Schema.toEquivalence(
  Schema.Struct({ model: Schema.String, ...LlmTokenPrices.fields }),
)

/** What a list of prices changes of the stored ones. */
export class LlmPriceChanges {
  /**
   * What the listed `prices` change of the `current` ones: a model none of them holds is created,
   * one whose four token prices differ is updated, as its current price at the listed ones, an
   * equal one is left as it is.
   */
  static readonly diff = (
    prices: ReadonlyArray<LlmModelPrice>,
    current: ReadonlyArray<LlmPrice>,
  ): LlmPriceDiff => {
    const [update, create] = pipe(
      prices,
      Arr.filter((price) => !Arr.some(current, (row) => isSamePrice(price, row))),
      Arr.partition((price) =>
        Arr.findFirst(current, (row) => row.model === price.model).pipe(
          Option.map((row) => new LlmPrice({ ...row, ...price })),
          Result.fromOption(() => price),
        ),
      ),
    )
    return { create, update }
  }
}
