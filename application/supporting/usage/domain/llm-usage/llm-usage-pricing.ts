import { type Data, Match, Struct, type Types } from 'effect'

import type { LlmTokenPrices } from '#usage/domain/llm-price/llm-price.model'
import { LlmUsageCost } from '#usage/domain/llm-usage/llm-usage-cost'
import type { LlmUsage } from '#usage/domain/llm-usage/llm-usage.model'
import type { LlmModel } from '#usage/domain/llm-usage/llm-usage.util'

/**
 * One billed request of a language model, in the module's words: answered with its outcome and
 * tokens, or unanswered, known only by what it sent.
 */
export type LlmBilledRequest = Data.TaggedEnum<{
  Answered: Types.Simplify<
    Pick<
      LlmUsage,
      | 'cacheReadTokens'
      | 'cacheWriteTokens'
      | 'inputTokens'
      | 'outcome'
      | 'outputTokens'
      | 'periodStartedAt'
      | 'purpose'
      | 'userId'
    > & { readonly model: LlmModel }
  >
  Unanswered: Types.Simplify<
    Pick<LlmUsage, 'periodStartedAt' | 'purpose' | 'userId'> & {
      readonly model: LlmModel
      readonly bytes: number
      readonly maxTokens: number
    }
  >
}>

/** A billed request priced at its model's price, as the usage it is stored as. */
export class LlmUsagePricing {
  static readonly build = (
    request: LlmBilledRequest,
    price: LlmTokenPrices,
  ): typeof LlmUsage.jsonCreate.Type =>
    Match.valueTags(request, {
      Answered: (answered) => ({
        ...Struct.pick(answered, [
          'userId',
          'periodStartedAt',
          'purpose',
          'model',
          'outcome',
          'inputTokens',
          'outputTokens',
          'cacheReadTokens',
          'cacheWriteTokens',
        ]),
        costNanousd: LlmUsageCost.build(answered, price),
        costEstimated: false,
      }),
      // No answer came, so no tokens are known: the usage holds the estimate's cost alone.
      Unanswered: (unanswered) => ({
        ...Struct.pick(unanswered, ['userId', 'periodStartedAt', 'purpose', 'model']),
        outcome: 'timeout' as const,
        inputTokens: 0,
        outputTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        costNanousd: LlmUsageCost.buildEstimated(unanswered, price),
        costEstimated: true,
      }),
    })
}
