import { Array as Arr, pipe, Result, Schema } from 'effect'

import type { LlmModelPrice } from '#usage/domain/llm-price.model'
import { LlmTokenPrices } from '#usage/domain/llm-price.model'
import { LlmModel } from '#usage/domain/llm-usage.util'

const isSamePrice = Schema.toEquivalence(
  Schema.Struct({ model: LlmModel, ...LlmTokenPrices.fields }),
)

/** The rules of a language model's price. */
export class LlmPricePolicy {
  /**
   * What the wanted `prices` change of the `current` ones: a model none of them holds is created,
   * one whose four token prices differ is updated to them, an equal one is left as it is.
   */
  static readonly diff = (
    prices: ReadonlyArray<LlmModelPrice>,
    current: ReadonlyArray<LlmModelPrice>,
  ) => {
    const [update, create] = pipe(
      prices,
      Arr.differenceWith<LlmModelPrice>((price, row) => isSamePrice(price, row))(current),
      Arr.partition((price) =>
        Arr.some(current, (row) => row.model === price.model)
          ? Result.succeed(price)
          : Result.fail(price),
      ),
    )
    return { create, update }
  }
}
