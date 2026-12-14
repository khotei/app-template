import { Effect, Layer, Match, Schema, type Types } from 'effect'

import { type LlmRequestUsage, LlmUsageMeter } from '@app-template/kernel/llm/model'

import { LlmModel, LlmUsage } from '#usage/domain/llm-usage.model'
import { LlmUsageService } from '#usage/services/llm-usage.service'

/** Whom a language model's calls are billed to, a user, and what for. */
export type UserLlmUsageOwner = Types.Simplify<Pick<LlmUsage, 'userId' | 'purpose'>>

/**
 * Bills each request the language model's calls under `billTo` send to a user, for a purpose, as a
 * usage `LlmUsageService` prices and writes; a call nested inside, billed to another owner, goes to
 * its own. A request whose model or stop reason the usage cannot hold dies naming its model, as a
 * request billed with no row would undercount every allowance.
 */
export class UserLlmUsageMeter extends LlmUsageMeter.Class<UserLlmUsageMeter, UserLlmUsageOwner>()(
  '@app-template/application/usage/services/UserLlmUsageMeter',
) {
  static readonly layerNoDeps = Layer.effect(
    this,
    Effect.gen(function* () {
      const usages = yield* LlmUsageService

      const record = Effect.fn('UserLlmUsageMeter.billTo')(function* (
        owner: UserLlmUsageOwner,
        usage: LlmRequestUsage,
      ) {
        const billed = yield* Match.valueTags(usage, {
          Answered: ({ model, usage, stopReason }) =>
            Effect.all({
              model: Schema.decodeUnknownEffect(LlmModel)(model),
              outcome: Schema.decodeUnknownEffect(LlmUsage.fields.outcome)(stopReason),
            }).pipe(
              Effect.map((decoded) => ({
                _tag: 'Answered' as const,
                ...owner,
                ...decoded,
                ...usage,
              })),
            ),
          Unanswered: ({ model, bytes, maxTokens }) =>
            Schema.decodeUnknownEffect(LlmModel)(model).pipe(
              Effect.map((decoded) => ({
                _tag: 'Unanswered' as const,
                ...owner,
                model: decoded,
                bytes,
                maxTokens,
              })),
            ),
        }).pipe(
          Effect.catchTag('SchemaError', ({ message }) =>
            Effect.die(`a request of ${usage.model} a usage cannot hold: ${message}`),
          ),
        )

        yield* usages.create(billed)
      })

      return UserLlmUsageMeter.of(LlmUsageMeter.make(record))
    }),
  )

  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageService.layer))
}
