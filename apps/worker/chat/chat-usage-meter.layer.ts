import { Effect, Layer, Match, Schema } from 'effect'

import { type ChatUsageCaller, ChatUsageMeter } from '@app-template/application/chat'
import { LlmModel, LlmUsage, LlmUsageService } from '@app-template/application/usage'
import { type LlmRequestUsage, LlmUsageMeter } from '@app-template/kernel/llm/model'

/**
 * The chat's meter, `LlmUsageMeter.make` over its record: each request the language model's calls
 * under `billTo` send recorded as a usage of the caller's user and purpose, through the
 * `LlmUsageService` its host provides. A request whose model or stop reason the usage cannot hold
 * dies naming its model, as a request billed with no row would undercount every allowance.
 */
export const ChatUsageMeterLayer = Layer.effect(
  ChatUsageMeter,
  Effect.gen(function* () {
    const usages = yield* LlmUsageService

    const record = Effect.fn('ChatUsageMeter.billTo')(function* (
      caller: ChatUsageCaller,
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
          Effect.die(`a request of ${usage.model} a usage cannot hold: ${message}`),
        ),
      )

      yield* usages.create(billed)
    })

    return ChatUsageMeter.of(LlmUsageMeter.make(record))
  }),
)
