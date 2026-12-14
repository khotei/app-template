import { Schema } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/model'

import { LlmUsageId } from '#usage/domain/llm-usage.util'

/** The language models the app calls, each with a price in `LlmUsageCost`. */
export const llmModels = ['claude-sonnet-5-5', 'claude-haiku-5-5'] as const

export const LlmModel = Schema.Literals(llmModels)
export type LlmModel = typeof LlmModel.Type

/**
 * What a language model's call was asked for, in its caller's words: a label usage stores and never
 * reads, so a new caller adds a purpose with no change here.
 */
export const LlmUsagePurpose = Schema.String.check(Schema.isNonEmpty()).pipe(
  Schema.brand('LlmUsagePurpose'),
)
export type LlmUsagePurpose = typeof LlmUsagePurpose.Type

/** Whom a language model's calls are billed to, a user, and what for. */
export interface UserLlmUsageOwner {
  readonly userId: UserId
  readonly purpose: LlmUsagePurpose
}

const NonNegativeInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))

/**
 * One billed call of a language model, as `llm_usages` holds it: the user it is billed to, what
 * it was asked for, how it ended (Anthropic's `stop_reason`, or `timeout` when no answer came),
 * its tokens and its price. A call with no answer is priced from what it sent, `costEstimated`.
 */
export class LlmUsage extends Model.Class<LlmUsage>('LlmUsage')({
  id: Model.UuidV7Insert(LlmUsageId),
  userId: UserId.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  purpose: LlmUsagePurpose.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  outcome: Schema.Literals([
    'end_turn',
    'max_tokens',
    'stop_sequence',
    'tool_use',
    'pause_turn',
    'refusal',
    'model_context_window_exceeded',
    'timeout',
  ]),
  model: LlmModel,
  /** The prompt's uncached tokens; the cached ones are apart. */
  inputTokens: NonNegativeInt,
  outputTokens: NonNegativeInt,
  cacheReadTokens: NonNegativeInt,
  cacheWriteTokens: NonNegativeInt,
  /** The price in billionths of a dollar. */
  costNanousd: NonNegativeInt,
  costEstimated: Schema.Boolean,
  createdAt: Model.DateTimeInsertFromDate,
}) {}
