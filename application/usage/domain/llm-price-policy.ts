import { Schema } from 'effect'

import { LlmTokenPrices } from '#usage/domain/llm-price.model'

const isSamePrice = Schema.toEquivalence(LlmTokenPrices)

/** The rules of a language model's price. */
export class LlmPricePolicy {
  /** Whether `price` differs from the model's `newest` in any of its four token prices. */
  static readonly isChanged = (newest: LlmTokenPrices, price: LlmTokenPrices) =>
    !isSamePrice(newest, price)
}
