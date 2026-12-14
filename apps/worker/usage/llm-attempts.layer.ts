import { Cause, Effect, Layer, Match, Schema } from 'effect'

import { LlmCaller, LlmModel, LlmUsage, LlmUsageService } from '@app-template/application/usage'
import { type LlmAttempt, LlmAttempts } from '@app-template/kernel/llm'

/**
 * Each attempt of the language model's client recorded as a usage of the user and the purpose the
 * `LlmCaller` around its call names, through the `LlmUsageService` its caller provides. An attempt
 * with no caller, or an answer whose model or stop reason the usage cannot hold, dies naming its
 * model, as a call billed to no one breaks every allowance.
 */
export const LlmAttemptsLayer = Layer.effect(
  LlmAttempts,
  Effect.gen(function* () {
    const usages = yield* LlmUsageService

    const report = Effect.fn('LlmAttempts.report')(function* (attempt: LlmAttempt) {
      const found = yield* Effect.serviceOption(LlmCaller)
      const caller = yield* Effect.fromOption(
        found,
        () =>
          new Cause.NoSuchElementError(
            `no LlmCaller provided around an attempt of ${attempt.model}`,
          ),
      ).pipe(Effect.orDie)

      const billed = yield* Match.valueTags(attempt, {
        Answered: ({ model, usage, stopReason }) =>
          Effect.all({
            model: Schema.decodeUnknownEffect(LlmModel)(model),
            outcome: Schema.decodeUnknownEffect(LlmUsage.fields.outcome)(stopReason),
          }).pipe(
            Effect.map((decoded) => ({
              _tag: 'Answered' as const,
              ...caller,
              ...decoded,
              ...usage,
            })),
          ),
        Unanswered: ({ model, bytes, maxTokens }) =>
          Schema.decodeUnknownEffect(LlmModel)(model).pipe(
            Effect.map((decoded) => ({
              _tag: 'Unanswered' as const,
              ...caller,
              model: decoded,
              bytes,
              maxTokens,
            })),
          ),
      }).pipe(
        Effect.catchTag('SchemaError', ({ message }) =>
          Effect.die(`an attempt of ${attempt.model} a usage cannot hold: ${message}`),
        ),
      )

      yield* usages.create(billed)
    })

    return LlmAttempts.of({ report })
  }),
)
