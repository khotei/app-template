import { type Data, Match, Struct, type Types } from 'effect'

import { SchemaModel } from '@app-template/packages/schema'

import type { LlmTokenPrices } from '#usage/domain/llm-price/llm-price.model'
import { LlmUsageCost } from '#usage/domain/llm-usage/llm-usage-cost'
import { LlmUsage } from '#usage/domain/llm-usage/llm-usage.model'
import type { LlmModel } from '#usage/domain/llm-usage/llm-usage.util'

/**
 * One billed request of a language model, in the module's words: answered with its outcome and
 * tokens; partly answered, with its prompt's tokens and the bytes of the text that came; or
 * unanswered, known only by what it sent.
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
  PartlyAnswered: Types.Simplify<
    Pick<
      LlmUsage,
      | 'cacheReadTokens'
      | 'cacheWriteTokens'
      | 'inputTokens'
      | 'periodStartedAt'
      | 'purpose'
      | 'userId'
    > & { readonly model: LlmModel; readonly textBytes: number }
  >
  Unanswered: Types.Simplify<
    Pick<LlmUsage, 'periodStartedAt' | 'purpose' | 'userId'> & {
      readonly model: LlmModel
      readonly bytes: number
      readonly maxTokens: number
    }
  >
}>

/** New usages, each a billed request at its model's price. It checks nothing and stores nothing. */
export class LlmUsageFactory {
  /** The id and time of a new usage, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(LlmUsage)

  /** The new usage a billed request is stored as, whole. */
  static readonly buildLlmUsage = (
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
      PartlyAnswered: (partlyAnswered) => {
        const outputTokens = LlmUsageCost.buildEstimatedOutputTokens(partlyAnswered.textBytes)
        return new LlmUsage({
          ...generated,
          ...Struct.pick(partlyAnswered, [
            'userId',
            'periodStartedAt',
            'purpose',
            'model',
            'inputTokens',
            'cacheReadTokens',
            'cacheWriteTokens',
          ]),
          costEstimated: true,
          costNanousd: LlmUsageCost.build({ ...partlyAnswered, outputTokens }, price),
          outcome: 'timeout',
          outputTokens,
        })
      },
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
