import { type Column, count, type SQL, sql, sum } from 'drizzle-orm'
import { Array as Arr, Context, Effect, Layer, type Option } from 'effect'

import { DatabaseClient, type LlmUsageColumns, llmUsages } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'

import type { LlmUsageEntitySelectWhere, LlmUsageEntityTotals } from '#usage/data/llm-usage.entity'

/** A column's sum over the rows, zero where there are none, as a number. */
const sumOrZero = (column: Column): SQL<number> => sql`coalesce(${sum(column)}, 0)`.mapWith(Number)

/** The totals `aggregate` reads, one row whatever it selects. */
const totals = {
  calls: count(),
  inputTokens: sumOrZero(llmUsages.inputTokens),
  outputTokens: sumOrZero(llmUsages.outputTokens),
  cacheReadTokens: sumOrZero(llmUsages.cacheReadTokens),
  cacheWriteTokens: sumOrZero(llmUsages.cacheWriteTokens),
  costNanousd: sumOrZero(llmUsages.costNanousd),
}

export class LlmUsageRepository extends Context.Service<
  LlmUsageRepository,
  {
    /**
     * Dies when a count or the cost is negative, when `costEstimated` is not
     * `outcome === 'timeout'`, or when no user holds `userId`.
     */
    readonly insert: (usage: LlmUsageColumns) => Effect.Effect<void>
    /** The totals of the rows where `where` holds, zero of each where none does. */
    readonly aggregate: (where: LlmUsageEntitySelectWhere) => Effect.Effect<LlmUsageEntityTotals>
    /** The first row in creation order where `where` holds, a tie broken by id. */
    readonly selectFirst: (
      where: LlmUsageEntitySelectWhere,
    ) => Effect.Effect<Option.Option<LlmUsageColumns>>
  }
>()('@app-template/application/supporting/usage/data/LlmUsageRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      insert: Effect.fn('LlmUsageRepository.insert')(
        (usage) => db.insert(llmUsages).values(usage),
        DbQuery.orDie,
      ),
      aggregate: Effect.fn('LlmUsageRepository.aggregate')(
        (where) => db.select(totals).from(llmUsages).where(DbFilter.encode(llmUsages, where)),
        // An aggregate with no `GROUP BY` returns one row, whatever it selects.
        Effect.map((rows) => Arr.getUnsafe(rows, 0)),
        DbQuery.orDie,
      ),
      // `llm_usages` has no relation, so a plain select, ordered as `EntityOrder.inCreationOrder`.
      selectFirst: Effect.fn('LlmUsageRepository.selectFirst')(
        (where) =>
          db
            .select()
            .from(llmUsages)
            .where(DbFilter.encode(llmUsages, where))
            .orderBy(llmUsages.createdAt, llmUsages.id)
            .limit(1),
        Effect.map((rows) => Arr.head(rows)),
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
