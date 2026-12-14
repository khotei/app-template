import type { Types } from 'effect'

import type { LlmModel, LlmUsage } from '#usage/domain/llm-usage.model'

/**
 * Each model's price of a token, in billionths of a dollar, from Anthropic's pricing page: a cache
 * write at the 5-minute rate, the only one the app asks for, and Haiku's rate for a prompt up to
 * 100 000 tokens.
 */
const llmModelPrices = {
  'claude-sonnet-5-5': { input: 2_000, cacheWrite: 2_500, cacheRead: 100, output: 10_000 },
  'claude-haiku-5-5': { input: 100, cacheWrite: 125, cacheRead: 10, output: 500 },
} as const satisfies Record<
  LlmModel,
  { input: number; cacheWrite: number; cacheRead: number; output: number }
>

/** What a call of a language model cost, in billionths of a dollar. */
export class LlmUsageCost {
  static readonly build = (
    usage: Types.Simplify<
      Pick<
        LlmUsage,
        'model' | 'inputTokens' | 'outputTokens' | 'cacheReadTokens' | 'cacheWriteTokens'
      >
    >,
  ) => {
    const price = llmModelPrices[usage.model]
    return (
      usage.inputTokens * price.input +
      usage.cacheWriteTokens * price.cacheWrite +
      usage.cacheReadTokens * price.cacheRead +
      usage.outputTokens * price.output
    )
  }

  /**
   * A call with no answer, priced from what it sent: each byte of the request as an input token
   * and `maxTokens` as output, as the provider bills it unseen and the overcount errs toward the
   * owner's budget.
   */
  static readonly estimate = (
    model: LlmModel,
    { bytes, maxTokens }: { readonly bytes: number; readonly maxTokens: number },
  ) => {
    const price = llmModelPrices[model]
    return bytes * price.input + maxTokens * price.output
  }
}
