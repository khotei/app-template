import type { TableFilter } from 'drizzle-orm'
import type { SetRequired } from 'type-fest'

import type { Types } from 'effect'

import type { LlmUsageColumns, llmUsages } from '@app-template/kernel/data'

/**
 * The filter of the usages' columns but the user, whom a read names by id alone: a relational
 * read renders `{ userId: {} }` as no condition, which would read any user's rows.
 */
type LlmUsageEntityFilter = Types.Simplify<
  Omit<TableFilter<typeof llmUsages>, 'userId'> & { readonly userId?: LlmUsageColumns['userId'] }
>

/** A read finds the rows of a user, or every user's created from a time. */
export type LlmUsageEntitySelectWhere = Types.Simplify<
  | SetRequired<LlmUsageEntityFilter, 'userId'>
  | (LlmUsageEntityFilter & { readonly createdAt: { readonly gte: Date } })
>

/** The totals of the rows a read selects: their count and the sum of each count and the cost. */
export type LlmUsageEntityTotals = Types.Simplify<
  Pick<
    LlmUsageColumns,
    'cacheReadTokens' | 'cacheWriteTokens' | 'costNanousd' | 'inputTokens' | 'outputTokens'
  > & { readonly calls: number }
>
