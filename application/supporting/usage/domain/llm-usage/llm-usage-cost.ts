import type { Types } from 'effect'

import type { LlmTokenPrices } from '#usage/domain/llm-price/llm-price.model'
import type { LlmUsage } from '#usage/domain/llm-usage/llm-usage.model'

/**
 * What a billed request cost at its model's price, in billionths of a dollar, and the output it is
 * priced by where its answer ended early.
 */
export class LlmUsageCost {
  static readonly build = (
    usage: Types.Simplify<
      Pick<LlmUsage, 'cacheReadTokens' | 'cacheWriteTokens' | 'inputTokens' | 'outputTokens'>
    >,
    price: LlmTokenPrices,
  ): number =>
    usage.inputTokens * price.inputNanousd +
    usage.cacheWriteTokens * price.cacheWriteNanousd +
    usage.cacheReadTokens * price.cacheReadNanousd +
    usage.outputTokens * price.outputNanousd

  /**
   * A request with no answer, priced from what it sent: each byte of the request as an input token
   * and `maxTokens` as output, as the provider bills it unseen and the overcount errs toward the
   * owner's budget.
   */
  static readonly buildEstimated = (
    { bytes, maxTokens }: { readonly bytes: number; readonly maxTokens: number },
    price: LlmTokenPrices,
  ): number => bytes * price.inputNanousd + maxTokens * price.outputNanousd

  /**
   * The output tokens of an answer that ended early, by the bytes of its text that came: 3 a token,
   * few, so the overcount errs toward the owner's budget.
   */
  static readonly buildEstimatedOutputTokens = (textBytes: number): number =>
    Math.ceil(textBytes / 3)
}
