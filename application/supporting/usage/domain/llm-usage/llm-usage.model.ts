import { Schema, type Types } from 'effect'
import { Model } from 'effect/schema'

import { UserId } from '@app-template/application/user/domain'

import {
  type LlmModel,
  LlmUsageId,
  Nanousd,
  NonNegativeInt,
} from '#usage/domain/llm-usage/llm-usage.util'

/**
 * What a language model's call was asked for, in its caller's words: a label usage stores and never
 * reads, so a new caller adds a purpose with no change here.
 */
export const LlmUsagePurpose = Schema.NonEmptyString.pipe(Schema.brand('LlmUsagePurpose'))
export type LlmUsagePurpose = typeof LlmUsagePurpose.Type

/**
 * One billed call of a language model, as `llm_usages` holds it: the user it is billed to, what
 * it was asked for, how it ended (Anthropic's `stop_reason`, or `timeout` when no answer came),
 * its tokens and its price. A call with no answer is priced from what it sent, `costEstimated`.
 * `periodStartedAt` names the user's period it is counted in.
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
  ]).pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  /**
   * Text, as stored: a row keeps the model it was billed for after the app stops calling it, so
   * a read never refuses it; the closed `LlmModel` is the billed request's, at the write.
   */
  model: Schema.String.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  /** The prompt's uncached tokens; the cached ones are apart. */
  inputTokens: NonNegativeInt.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  outputTokens: NonNegativeInt.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  cacheReadTokens: NonNegativeInt.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  cacheWriteTokens: NonNegativeInt.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  costNanousd: Nanousd.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  costEstimated: Schema.Boolean.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  periodStartedAt: Schema.DateTimeUtcFromDate.pipe(Model.FieldExcept(['update', 'jsonUpdate'])),
  createdAt: Model.DateTimeInsertFromDate,
}) {}

/** A usage as a billed request is stored: its model one the app calls. */
export type LlmUsageCreate = Types.Simplify<
  Omit<typeof LlmUsage.jsonCreate.Type, 'model'> & { readonly model: LlmModel }
>
