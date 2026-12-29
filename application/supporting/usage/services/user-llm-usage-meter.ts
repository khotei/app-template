import { Cause, Effect, Layer, Match, Schema, type Types } from 'effect'

import { type LlmRequestUsage, LlmUsageMeter } from '@app-template/kernel/llm/model'

import { llmPriceDefaults } from '#usage/domain/llm-price/llm-price.model'
import { LlmUsageFactory } from '#usage/domain/llm-usage/llm-usage-factory'
import { LlmUsage } from '#usage/domain/llm-usage/llm-usage.model'
import { LlmModel } from '#usage/domain/llm-usage/llm-usage.util'
import { LlmPriceRepository } from '#usage/infra/data/llm-price.repository'
import { LlmUsageRepository } from '#usage/infra/data/llm-usage.repository'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period-calculator'

/** Whom a language model's calls are billed to, a user, and what for. */
export type UserLlmUsageOwner = Types.Simplify<Pick<LlmUsage, 'purpose' | 'userId'>>

/**
 * Bills each request the language model's calls under `billTo` send to a user, for a purpose, as a
 * usage priced at its model's price in the user's current period; it never refuses one past the
 * limit. A call nested inside, billed to another owner, goes to its own. A request whose model or
 * stop reason the usage cannot hold dies naming its model, as a request billed with no row would
 * undercount every limit.
 */
export class UserLlmUsageMeter extends LlmUsageMeter.Class<UserLlmUsageMeter, UserLlmUsageOwner>()(
  '@app-template/application/supporting/usage/services/UserLlmUsageMeter',
) {
  static readonly layerNoDeps = Layer.effect(
    this,
    Effect.gen(function* () {
      const usages = yield* LlmUsageRepository
      const prices = yield* LlmPriceRepository
      const periods = yield* LlmUsagePeriodCalculator

      const record = Effect.fn('UserLlmUsageMeter.billTo')(function* (
        owner: UserLlmUsageOwner,
        usage: LlmRequestUsage,
      ) {
        const billed = yield* Match.valueTags(usage, {
          Answered: ({ model, usage, stopReason }) =>
            Effect.all(
              {
                model: Schema.decodeUnknownEffect(LlmModel)(model),
                outcome: Schema.decodeUnknownEffect(LlmUsage.fields.outcome)(stopReason),
              },
              { concurrency: 1 },
            ).pipe(
              Effect.map((decoded) => ({
                _tag: 'Answered' as const,
                ...owner,
                ...decoded,
                ...usage,
              })),
            ),
          PartlyAnswered: ({ model, textBytes, usage }) =>
            Schema.decodeUnknownEffect(LlmModel)(model).pipe(
              Effect.map((decoded) => ({
                _tag: 'PartlyAnswered' as const,
                ...owner,
                ...usage,
                model: decoded,
                textBytes,
              })),
            ),
          Unanswered: ({ model, bytes, maxTokens }) =>
            Schema.decodeUnknownEffect(LlmModel)(model).pipe(
              Effect.map((decoded) => ({
                _tag: 'Unanswered' as const,
                ...owner,
                bytes,
                maxTokens,
                model: decoded,
              })),
            ),
        }).pipe(
          Effect.catchTag('SchemaError', ({ message }) =>
            Effect.die(`a request of ${usage.model} a usage cannot hold: ${message}`),
          ),
        )

        const period = yield* periods.getCurrent(owner.userId)
        const price = yield* prices.getOne({ model: billed.model }).pipe(
          // A model no import has priced yet is billed at the code's price, never left unbilled.
          Effect.catchTag('LlmPriceNotFoundError', (error) =>
            Effect.logWarning('usage priced by defaults', Cause.fail(error)).pipe(
              Effect.as(llmPriceDefaults[billed.model]),
              Effect.annotateLogs({ model: error.model }),
            ),
          ),
        )

        const generated = yield* LlmUsageFactory.generateFields
        const llmUsage = LlmUsageFactory.buildLlmUsage(
          { ...billed, periodStartedAt: period.startedAt },
          { generated, price },
        )
        yield* usages.insert(llmUsage)
      })

      return UserLlmUsageMeter.of(LlmUsageMeter.make(record))
    }),
  )

  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide([
      LlmUsageRepository.layer,
      LlmPriceRepository.layer,
      LlmUsagePeriodCalculator.layer,
    ]),
  )
}
