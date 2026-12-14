import { Array as Arr, Context, Effect, Layer, type Option, Struct } from 'effect'

import { DatabaseClient, type LlmPriceColumns, llmPrices } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'

import {
  type LlmPriceEntitySelectWhere,
  type LlmPriceEntitySet,
  type LlmPriceEntityWhere,
  LlmPriceStatement,
} from '#usage/data/llm-price.entity'

export class LlmPriceRepository extends Context.Service<
  LlmPriceRepository,
  {
    /** Writes every row in one statement; dies when a price is negative or its model has a row. */
    readonly insert: (prices: Arr.NonEmptyReadonlyArray<LlmPriceColumns>) => Effect.Effect<void>
    /** Writes the fields of `set` a price may change on its model's row; dies when it writes nothing. */
    readonly update: (set: LlmPriceEntitySet, where: LlmPriceEntityWhere) => Effect.Effect<void>
    readonly selectOne: (
      where: LlmPriceEntitySelectWhere,
    ) => Effect.Effect<Option.Option<LlmPriceColumns>>
    readonly selectMany: (
      where: LlmPriceEntitySelectWhere,
    ) => Effect.Effect<ReadonlyArray<LlmPriceColumns>>
  }
>()('@app-template/application/usage/data/LlmPriceRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      insert: Effect.fn('LlmPriceRepository.insert')(
        (prices) => db.insert(llmPrices).values(Arr.copy(prices)),
        DbQuery.orDie,
      ),
      update: Effect.fn('LlmPriceRepository.update')(
        (set, where) =>
          db
            .update(llmPrices)
            .set(Struct.pick(set, LlmPriceStatement.setColumns))
            .where(DbFilter.encode(llmPrices, where))
            .returning({ id: llmPrices.id }),
        Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
        Effect.asVoid,
        DbQuery.orDie,
      ),
      selectOne: Effect.fn('LlmPriceRepository.selectOne')(
        (where) => db.select().from(llmPrices).where(DbFilter.encode(llmPrices, where)).limit(1),
        Effect.map((rows) => Arr.head(rows)),
        DbQuery.orDie,
      ),
      selectMany: Effect.fn('LlmPriceRepository.selectMany')(
        (where) => db.select().from(llmPrices).where(DbFilter.encode(llmPrices, where)),
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
