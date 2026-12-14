import type { Generated } from '@effect/ai-anthropic'
import { Context, type Data, Effect } from 'effect'

/**
 * What one request sent to the language model used: counted from its answer, or unknown, no answer
 * having come though the provider may bill it, known only by what it sent.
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
  Unanswered: { readonly model: string; readonly bytes: number; readonly maxTokens: number }
}>

/**
 * Where the language model's client hands each request's usage, read in the request's fiber, so a
 * caller provides it around the calls it meters; by default nowhere.
 */
export const LlmRequestUsageRecorder = Context.Reference<
  (usage: LlmRequestUsage) => Effect.Effect<void>
>('@app-template/kernel/llm/LlmRequestUsageRecorder', { defaultValue: () => () => Effect.void })
