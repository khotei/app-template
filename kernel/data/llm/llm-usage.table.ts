import { sql } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/effect-schema'
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  pgEnum,
  snakeCase,
  text,
  uuid,
} from 'drizzle-orm/pg-core'

import { DbColumn } from '@app-template/packages/db'

import { users } from '#kernel/data/user/user.table'

export const llmUsagePurposes = ['reply', 'summary', 'title'] as const

export const llmUsagePurpose = pgEnum('llm_usage_purpose', llmUsagePurposes)

/** Anthropic's `stop_reason` of an answered call, or `timeout` for one that got no answer. */
export const llmUsageOutcomes = [
  'end_turn',
  'max_tokens',
  'stop_sequence',
  'tool_use',
  'pause_turn',
  'refusal',
  'model_context_window_exceeded',
  'timeout',
] as const

export const llmUsageOutcome = pgEnum('llm_usage_outcome', llmUsageOutcomes)

export const llmUsages = snakeCase.table(
  'llm_usages',
  {
    id: DbColumn.id(),
    // No action on delete: a usage dropped with its user would give the allowance back.
    userId: uuid()
      .notNull()
      .references(() => users.id),
    purpose: llmUsagePurpose().notNull(),
    outcome: llmUsageOutcome().notNull(),
    model: text().notNull(),
    /** The prompt's uncached tokens, as Anthropic's `input_tokens`; the cached ones are apart. */
    inputTokens: integer().notNull(),
    outputTokens: integer().notNull(),
    cacheReadTokens: integer().notNull(),
    cacheWriteTokens: integer().notNull(),
    /** The price in billionths of a dollar, exact for an answered call. */
    costNanousd: bigint({ mode: 'number' }).notNull(),
    /** A call with no answer is priced from what it sent, as the provider bills it unseen. */
    costEstimated: boolean().notNull(),
    createdAt: DbColumn.createdAt(),
  },
  (table) => [
    check('llm_usages_input_tokens_check', sql`${table.inputTokens} >= 0`),
    check('llm_usages_output_tokens_check', sql`${table.outputTokens} >= 0`),
    check('llm_usages_cache_read_tokens_check', sql`${table.cacheReadTokens} >= 0`),
    check('llm_usages_cache_write_tokens_check', sql`${table.cacheWriteTokens} >= 0`),
    check('llm_usages_cost_nanousd_check', sql`${table.costNanousd} >= 0`),
    check(
      'llm_usages_cost_estimated_check',
      sql`${table.costEstimated} = (${table.outcome} = 'timeout')`,
    ),
    // A user's spend in a window: a sum over their rows since its start.
    index('llm_usages_user_id_created_at_index').on(table.userId, table.createdAt),
  ],
)

/** The columns of a usage, the row its insert takes whole. */
export const LlmUsageColumns = createSelectSchema(llmUsages)
export type LlmUsageColumns = typeof LlmUsageColumns.Type
