import type { Generated } from '@effect/ai-anthropic'
import { Context, type Data, Effect } from 'effect'

/**
 * What one request sent to the language model used: counted from its answer; partly answered, its
 * prompt counted as the answer began and its output known by the text that came; or unknown, no
 * answer having come though the provider may bill it, known only by what it sent.
 */
export type LlmRequestUsage = Data.TaggedEnum<{
  Answered: {
    readonly model: string
    readonly usage: {
      readonly inputTokens: number
      readonly outputTokens: number
      readonly cacheReadTokens: number
      readonly cacheWriteTokens: number
    }
    readonly stopReason: Generated.BetaStopReason | null
  }
  PartlyAnswered: {
    readonly model: string
    readonly usage: {
      readonly inputTokens: number
      readonly cacheReadTokens: number
      readonly cacheWriteTokens: number
    }
    readonly textBytes: number
  }
  Unanswered: { readonly model: string; readonly bytes: number; readonly maxTokens: number }
}>

/**
 * Where the language model's client hands each request's usage, read in the request's fiber; by
 * default nowhere. Internal to `application/core/kernel/llm`: a caller gives its record through
 * `LlmUsageMeter.withRequestUsageRecorder`, the one place that provides it.
 */
export const LlmRequestUsageRecorder = Context.Reference<
  (usage: LlmRequestUsage) => Effect.Effect<void>
>('@app-template/application/core/kernel/llm/LlmRequestUsageRecorder', {
  defaultValue: () => () => Effect.void,
})
