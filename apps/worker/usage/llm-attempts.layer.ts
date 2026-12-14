import { Cause, Effect, Layer, Match, Schema } from 'effect'

import { LlmCaller, LlmModel, LlmUsage, LlmUsageService } from '@app-template/application/usage'
import { type LlmAttempt, LlmAttempts } from '@app-template/kernel/llm'

/**
 * Each attempt of the language model's client recorded as a usage of the user and the purpose the
 * `LlmCaller` around its call names. An attempt with no caller, or an answer whose model or stop
 * reason the usage cannot hold, dies naming its model, as a call billed to no one breaks every
 * allowance.
 */
export const LlmAttemptsLayer = Layer.effect(
  LlmAttempts,
  Effect.gen(function* () {
    const usages = yield* LlmUsageService

    const report = Effect.fn('LlmAttempts.report')(function* (attempt: LlmAttempt) {
      const caller = yield* Effect.serviceOption(LlmCaller).pipe(
        Effect.flatMap((found) =>
          Effect.fromOption(
            found,
            () =>
              new Cause.NoSuchElementError(
                `no LlmCaller provided around an attempt of ${attempt.model}`,
              ),
          ),
        ),
        Effect.orDie,
      )
      const model = yield* Schema.decodeUnknownEffect(LlmModel)(attempt.model).pipe(Effect.orDie)

      const billed = yield* Match.valueTags(attempt, {
        Answered: ({ usage, stopReason }) =>
          Schema.decodeUnknownEffect(LlmUsage.fields.outcome)(stopReason).pipe(
            Effect.map((outcome) => ({
              _tag: 'Answered' as const,
              ...caller,
              model,
              outcome,
              ...usage,
            })),
            Effect.catchTag('SchemaError', ({ message }) =>
              Effect.die(`an answer of ${model} with no outcome a usage holds: ${message}`),
            ),
          ),
        Unanswered: ({ bytes, maxTokens }) =>
          Effect.succeed({ _tag: 'Unanswered' as const, ...caller, model, bytes, maxTokens }),
      })

      yield* usages.create(billed)
    })

    return LlmAttempts.of({ report })
  }),
).pipe(Layer.provide(LlmUsageService.layerNoDeps))
