import { desc } from 'drizzle-orm'
import { Array as Arr, Context, Effect, Layer, type Option } from 'effect'

import { DatabaseClient, type LlmPriceColumns, llmPrices } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'

import type { LlmPriceEntityWhere } from '#usage/data/llm-price.entity'

export class LlmPriceRepository extends Context.Service<
  LlmPriceRepository,
  {
    /** Dies when a price is negative. */
    readonly insert: (price: LlmPriceColumns) => Effect.Effect<void>
    /** The newest row `where` finds: created last, then the greater id. */
    readonly selectOne: (
      where: LlmPriceEntityWhere,
    ) => Effect.Effect<Option.Option<LlmPriceColumns>>
  }
>()('@app-template/application/usage/data/LlmPriceRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      insert: Effect.fn('LlmPriceRepository.insert')(
        (price) => db.insert(llmPrices).values(price),
        DbQuery.orDie,
      ),
      selectOne: Effect.fn('LlmPriceRepository.selectOne')(
        (where) =>
          db
            .select()
            .from(llmPrices)
            .where(DbFilter.encode(llmPrices, where))
            .orderBy(desc(llmPrices.createdAt), desc(llmPrices.id))
            .limit(1),
        Effect.map((rows) => Arr.head(rows)),
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
