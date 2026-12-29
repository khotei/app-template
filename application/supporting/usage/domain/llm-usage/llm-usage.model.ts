import { Schema } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/domain'
import { SchemaField } from '@app-template/packages/schema'

import { LlmUsageId, Nanousd } from '#usage/domain/llm-usage/llm-usage.util'

/**
 * What a language model's call was asked for, in its caller's words: a label usage stores and never
 * reads, so a new caller adds a purpose with no change here.
 */
export const LlmUsagePurpose = Schema.NonEmptyString.pipe(Schema.brand('LlmUsagePurpose'))
export type LlmUsagePurpose = typeof LlmUsagePurpose.Type

/**
 * One billed request of a language model, as `llm_usages` holds it: the user it is billed to, what
 * it was asked for, how it ended (Anthropic's `stop_reason`, or `timeout` when its answer never
 * ended), its tokens and its price. The price of a `timeout` is `costEstimated`: from the prompt's
 * tokens and the text that came, or, where no answer began, from what the request sent.
 */
export class LlmUsage extends Model.Class<LlmUsage>('LlmUsage')({
  cacheReadTokens: Schema.Natural.pipe(SchemaField.InsertOnly),
  cacheWriteTokens: Schema.Natural.pipe(SchemaField.InsertOnly),
  costEstimated: Schema.Boolean.pipe(SchemaField.InsertOnly),
  costNanousd: Nanousd.pipe(SchemaField.InsertOnly),
  createdAt: Model.DateTimeInsertFromDate,
  id: Model.UuidV7Insert(LlmUsageId),
  /** The prompt's uncached tokens; the cached ones are apart. */
  inputTokens: Schema.Natural.pipe(SchemaField.InsertOnly),
  /**
   * Text, as stored: a row keeps the model it was billed for after the app stops calling it, so
   * a read never refuses it; the closed `LlmModel` is the billed request's, at the write.
   */
  model: Schema.String.pipe(SchemaField.InsertOnly),
  outcome: Schema.Literals([
    'end_turn',
    'max_tokens',
    'stop_sequence',
    'tool_use',
    'pause_turn',
    'refusal',
    'model_context_window_exceeded',
    'timeout',
  ]).pipe(SchemaField.InsertOnly),
  outputTokens: Schema.Natural.pipe(SchemaField.InsertOnly),
  periodStartedAt: Schema.DateTimeUtcFromDate.pipe(SchemaField.InsertOnly),
  purpose: LlmUsagePurpose.pipe(SchemaField.InsertOnly),
  userId: UserId.pipe(SchemaField.InsertOnly),
}) {}
