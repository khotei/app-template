import { Array as Arr, pipe, Result, Schema, type Types } from 'effect'

import type { LlmModelPrice, LlmPrice } from '#usage/domain/llm-price/llm-price.model'
import { LlmTokenPrices } from '#usage/domain/llm-price/llm-price.model'

/** Two prices of one model, compared by its text, as a row stores it. */
const isSamePrice = Schema.toEquivalence(
  Schema.Struct({ model: Schema.String, ...LlmTokenPrices.fields }),
)

/** The rules of a language model's price. */
export class LlmPricePolicy {
  /**
   * What the wanted `prices` change of the `current` ones: a model none of them holds is created,
   * one whose four token prices differ is updated to them, an equal one is left as it is.
   */
  static readonly diff = (
    prices: ReadonlyArray<LlmModelPrice>,
    current: ReadonlyArray<Types.Simplify<Pick<LlmPrice, keyof LlmTokenPrices | 'model'>>>,
  ) => {
    const [update, create] = pipe(
      prices,
      Arr.filter((price) => !Arr.some(current, (row) => isSamePrice(price, row))),
      Arr.partition((price) =>
        Arr.some(current, (row) => row.model === price.model)
          ? Result.succeed(price)
          : Result.fail(price),
      ),
    )
    return { create, update }
  }
}
