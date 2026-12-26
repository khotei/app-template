import { type Data, Match, Struct, type Types } from 'effect'

import type { LlmTokenPrices } from '#usage/domain/llm-price/llm-price.model'
import { LlmUsageCost } from '#usage/domain/llm-usage/llm-usage-cost'
import { LlmUsage } from '#usage/domain/llm-usage/llm-usage.model'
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

/** A billed request priced at its model's price. */
export class LlmUsagePricing {
  /** The new usage a billed request is stored as, whole. */
  static readonly createLlmUsage = (
    request: LlmBilledRequest,
    {
      generated,
      price,
    }: {
      readonly generated: Pick<LlmUsage, 'createdAt' | 'id'>
      readonly price: LlmTokenPrices
    },
  ): LlmUsage =>
    Match.valueTags(request, {
      Answered: (answered) =>
        new LlmUsage({
          ...generated,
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
          costEstimated: false,
          costNanousd: LlmUsageCost.build(answered, price),
        }),
      // No answer came, so no tokens are known: the usage holds the estimate's cost alone.
      Unanswered: (unanswered) =>
        new LlmUsage({
          ...generated,
          ...Struct.pick(unanswered, ['userId', 'periodStartedAt', 'purpose', 'model']),
          cacheReadTokens: 0,
          cacheWriteTokens: 0,
          costEstimated: true,
          costNanousd: LlmUsageCost.buildEstimated(unanswered, price),
          inputTokens: 0,
          outcome: 'timeout',
          outputTokens: 0,
        }),
    })
}
