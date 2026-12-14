import { Context, type Data, Effect, Layer, Match, Struct, type Types } from 'effect'

import { RowCodec } from '@app-template/packages/schema'

import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import type { LlmTokenPrices } from '#usage/domain/llm-price.model'
import { LlmUsage } from '#usage/domain/llm-usage.model'
import { LlmUsageCost } from '#usage/domain/llm-usage-cost'

/**
 * One billed request of a language model, in the module's words: answered with its outcome and
 * tokens, or unanswered, known only by what it sent.
 */
export type LlmUsageCreate = Data.TaggedEnum<{
  Answered: Types.Simplify<
    Pick<
      LlmUsage,
      | 'userId'
      | 'purpose'
      | 'model'
      | 'outcome'
      | 'inputTokens'
      | 'outputTokens'
      | 'cacheReadTokens'
      | 'cacheWriteTokens'
    >
  >
  Unanswered: Types.Simplify<
    Pick<LlmUsage, 'userId' | 'purpose' | 'model'> & {
      readonly bytes: number
      readonly maxTokens: number
    }
  >
}>

export class LlmUsageService extends Context.Service<
  LlmUsageService,
  {
    /** Writes `usage` priced at `price`, its model's. */
    readonly create: (usage: LlmUsageCreate, price: LlmTokenPrices) => Effect.Effect<LlmUsage>
  }
>()('@app-template/application/usage/services/LlmUsageService', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageRepository

    const create = Effect.fn('LlmUsageService.create')(function* (
      usage: LlmUsageCreate,
      price: LlmTokenPrices,
    ) {
      const { set, row } = yield* RowCodec.makeInsert(LlmUsage)(
        Match.valueTags(usage, {
          Answered: (answered) => ({
            ...Struct.pick(answered, [
              'userId',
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
          // No answer came, so no tokens are known: the row holds the estimate's cost alone.
          Unanswered: (unanswered) => ({
            ...Struct.pick(unanswered, ['userId', 'purpose', 'model']),
            outcome: 'timeout' as const,
            inputTokens: 0,
            outputTokens: 0,
            cacheReadTokens: 0,
            cacheWriteTokens: 0,
            costNanousd: LlmUsageCost.estimate(unanswered, price),
            costEstimated: true,
          }),
        }),
      )

      yield* usages.insert(row)
      return new LlmUsage(set)
    })

    return { create }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageRepository.layer))
}
