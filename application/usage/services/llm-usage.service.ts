import { Context, type Data, Effect, Layer, Match, Struct, type Types } from 'effect'

import { LlmUsageRepository } from '@app-template/kernel/data'
import { RowCodec } from '@app-template/packages/schema'

import { LlmUsage } from '#usage/domain/llm-usage.model'
import { LlmUsageCost } from '#usage/domain/llm-usage-cost'

/**
 * One billed attempt of a language model, in the module's words: answered with its outcome and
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
  { readonly create: (attempt: LlmUsageCreate) => Effect.Effect<LlmUsage> }
>()('@app-template/application/usage/services/LlmUsageService', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageRepository

    const create = Effect.fn('LlmUsageService.create')(function* (attempt: LlmUsageCreate) {
      const { set, row } = yield* RowCodec.makeInsert(LlmUsage)(
        Match.valueTags(attempt, {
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
            costNanousd: LlmUsageCost.build(answered),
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
            costNanousd: LlmUsageCost.estimate(unanswered.model, unanswered),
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
