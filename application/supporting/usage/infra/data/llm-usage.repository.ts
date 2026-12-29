import { type Column, count, type SQL, sql, sum } from 'drizzle-orm'
import type { SetRequired } from 'type-fest'

import { Array as Arr, Context, Effect, Layer, type Types } from 'effect'

import { DbFilter, DbQuery } from '@app-template/core-packages/db'
import {
  DatabaseClient,
  llmUsages,
  type SelectOptionsOf,
  Where,
  type WhereRange,
} from '@app-template/kernel/data'
import { type InsertOf, SchemaRowCodec } from '@app-template/packages/schema'

import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'
import { LlmUsage } from '#usage/domain/llm-usage/llm-usage.model'

/** A usage an insert stores, whole, as no read fills any of it. */
export type LlmUsageInsert = InsertOf<typeof LlmUsage>

/** A read of many names the user whose usages it reads, narrowed by their times. */
export type LlmUsagesWhere = Types.Simplify<
  Pick<LlmUsage, 'userId'> & {
    readonly createdAt?: WhereRange<LlmUsage['createdAt']>
    readonly periodStartedAt?: WhereRange<LlmUsage['periodStartedAt']>
  }
>

/** The usages a sum totals: one user's, or every user's created from a time. */
export type LlmUsageSumWhere =
  | LlmUsagesWhere
  | {
      readonly createdAt: SetRequired<WhereRange<LlmUsage['createdAt']>, 'from'>
      readonly userId?: never
    }

/** A column's sum over the rows, zero where there are none, as a number. */
const sumOrZero = (column: Column): SQL<number> => sql`coalesce(${sum(column)}, 0)`.mapWith(Number)

/** The totals `sum` reads, one row whatever it selects. */
const totals = {
  cacheReadTokens: sumOrZero(llmUsages.cacheReadTokens),
  cacheWriteTokens: sumOrZero(llmUsages.cacheWriteTokens),
  calls: count(),
  costNanousd: sumOrZero(llmUsages.costNanousd),
  inputTokens: sumOrZero(llmUsages.inputTokens),
  outputTokens: sumOrZero(llmUsages.outputTokens),
}

export class LlmUsageRepository extends Context.Service<
  LlmUsageRepository,
  {
    /**
     * Stores the usage, or each of a list in one statement, and returns what it was handed; dies,
     * storing none, when `costEstimated` is not `outcome === 'timeout'`, or when no user holds
     * `userId`. A usage is never changed.
     */
    readonly insert: {
      <U extends LlmUsageInsert>(usage: U): Effect.Effect<U>
      <U extends LlmUsageInsert>(usages: ReadonlyArray<U>): Effect.Effect<ReadonlyArray<U>>
    }
    /** At most `limit` of the usages `where` finds, the first in the order `options` names. */
    readonly select: (
      where: LlmUsagesWhere,
      options: Types.Simplify<SelectOptionsOf<'llmUsages'> & { readonly limit: number }>,
    ) => Effect.Effect<ReadonlyArray<LlmUsage>>
    /** The totals of the usages `where` finds, zero of each where it finds none. */
    readonly sum: (where: LlmUsageSumWhere) => Effect.Effect<LlmUsageTotals>
  }
>()('@app-template/application/supporting/usage/infra/data/LlmUsageRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      insert: Effect.fn('LlmUsageRepository.insert')(function* <
        G extends LlmUsageInsert | ReadonlyArray<LlmUsageInsert>,
      >(given: G): Effect.fn.Return<G> {
        const rows = yield* Effect.forEach(
          Arr.ensure(given),
          (usage) => SchemaRowCodec.encodeInsert(LlmUsage)(usage),
          { concurrency: 1 },
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* db.insert(llmUsages).values(rows).pipe(DbQuery.orDie)
        }
        return given
      }),
      select: Effect.fn('LlmUsageRepository.select')(
        (where, options) => db.query.llmUsages.findMany({ ...options, where: Where.encode(where) }),
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeMany(LlmUsage)(rows)),
      ),
      sum: Effect.fn('LlmUsageRepository.sum')(
        (where) =>
          db
            .select(totals)
            .from(llmUsages)
            .where(DbFilter.encode(llmUsages, Where.encode(where))),
        // An aggregate with no `GROUP BY` returns one row, whatever it selects.
        Effect.map((rows) => new LlmUsageTotals(Arr.getUnsafe(rows, 0))),
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
