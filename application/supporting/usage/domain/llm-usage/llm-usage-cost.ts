import type { Types } from 'effect'

import type { LlmTokenPrices } from '#usage/domain/llm-price/llm-price.model'
import type { LlmUsage } from '#usage/domain/llm-usage/llm-usage.model'

/** What a call of a language model cost at its model's price, in billionths of a dollar. */
export class LlmUsageCost {
  static readonly build = (
    usage: Types.Simplify<
      Pick<LlmUsage, 'inputTokens' | 'outputTokens' | 'cacheReadTokens' | 'cacheWriteTokens'>
    >,
    price: LlmTokenPrices,
  ) =>
    usage.inputTokens * price.inputNanousd +
    usage.cacheWriteTokens * price.cacheWriteNanousd +
    usage.cacheReadTokens * price.cacheReadNanousd +
    usage.outputTokens * price.outputNanousd

  /**
   * A call with no answer, priced from what it sent: each byte of the request as an input token
   * and `maxTokens` as output, as the provider bills it unseen and the overcount errs toward the
   * owner's budget.
   */
  static readonly buildEstimated = (
    { bytes, maxTokens }: { readonly bytes: number; readonly maxTokens: number },
    price: LlmTokenPrices,
  ) => bytes * price.inputNanousd + maxTokens * price.outputNanousd
}
