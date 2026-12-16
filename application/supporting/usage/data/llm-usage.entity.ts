import type { TableFilter } from 'drizzle-orm'
import type { Types } from 'effect'
import type { RequireAtLeastOne } from 'type-fest'

import type { LlmUsageColumns, llmUsages } from '@app-template/kernel/data'

/** A read finds the rows of a user, or every user's created in a range. */
export type LlmUsageEntitySelectWhere = Types.Simplify<
  RequireAtLeastOne<TableFilter<typeof llmUsages>, 'userId' | 'createdAt'>
>

/** The totals of the rows a read selects: their count and the sum of each count and the cost. */
export type LlmUsageEntityTotals = Types.Simplify<
  { readonly calls: number } & Pick<
    LlmUsageColumns,
    'inputTokens' | 'outputTokens' | 'cacheReadTokens' | 'cacheWriteTokens' | 'costNanousd'
  >
>
