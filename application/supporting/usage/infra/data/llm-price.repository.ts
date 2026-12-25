import { Array as Arr, Context, Effect, Layer, Struct, type Types } from 'effect'

import { DatabaseClient, llmPrices, Where } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'
import { type InsertOf, SchemaRowCodec } from '@app-template/packages/schema'

import { LlmPrice, LlmPriceNotFoundError } from '#usage/domain/llm-price/llm-price.model'

/** A price an insert stores, whole, as no read fills any of it. */
export type LlmPriceInsert = InsertOf<typeof LlmPrice>

/** A model's price, its one row. */
export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>

/** The times a price's row may still have last changed at for an update to write it, beside its id. */
export interface LlmPriceUpdateWhere {
  readonly updatedAt: ReadonlyArray<LlmPrice['updatedAt']>
}

export class LlmPriceRepository extends Context.Service<
  LlmPriceRepository,
  {
    /**
     * Stores the price, or each of a list in one statement, and returns what it was handed; dies,
     * storing none, when a price is negative or its model has a row.
     */
    readonly insert: {
      <P extends LlmPriceInsert>(price: P): Effect.Effect<P>
      <P extends LlmPriceInsert>(prices: ReadonlyArray<P>): Effect.Effect<ReadonlyArray<P>>
    }
    /**
     * Writes the price's four token prices on its own row, found by its id, while the row last
     * changed at one of `where`'s times, if it states them; returns the price with `updatedAt`
     * moved to now, and dies when it writes nothing. With no `where` it writes over whatever a
     * rival left.
     *
     * A list is one statement a price, in its order, `where` holding for each; it dies at the first
     * that writes nothing, and only its caller's transaction takes back those before it.
     */
    readonly update: {
      (price: LlmPrice, where?: LlmPriceUpdateWhere): Effect.Effect<LlmPrice>
      (
        prices: ReadonlyArray<LlmPrice>,
        where?: LlmPriceUpdateWhere,
      ): Effect.Effect<ReadonlyArray<LlmPrice>>
    }
    /** The price of the model `where` names. */
    readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
    /** Every price, in no stated order. */
    readonly select: () => Effect.Effect<ReadonlyArray<LlmPrice>>
  }
>()('@app-template/application/supporting/usage/infra/data/LlmPriceRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    const updateOne = Effect.fnUntraced(function* (price: LlmPrice, where?: LlmPriceUpdateWhere) {
      const { row, set } = yield* SchemaRowCodec.makeUpdate(LlmPrice)(price)

      yield* db
        .update(llmPrices)
        .set(Struct.omit(row, ['id']))
        .where(DbFilter.encode(llmPrices, Where.encode({ ...where, id: price.id })))
        .returning({ id: llmPrices.id })
        .pipe(
          Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
          DbQuery.orDie,
        )
      return new LlmPrice({ ...price, updatedAt: set.updatedAt })
    })

    const updateGiven = Effect.fn('LlmPriceRepository.update')(function* (
      given: LlmPrice | ReadonlyArray<LlmPrice>,
      where?: LlmPriceUpdateWhere,
    ) {
      if ('id' in given) return yield* updateOne(given, where)
      return yield* Effect.forEach(given, (price) => updateOne(price, where))
    })

    function update(price: LlmPrice, where?: LlmPriceUpdateWhere): Effect.Effect<LlmPrice>
    function update(
      prices: ReadonlyArray<LlmPrice>,
      where?: LlmPriceUpdateWhere,
    ): Effect.Effect<ReadonlyArray<LlmPrice>>
    function update(
      given: LlmPrice | ReadonlyArray<LlmPrice>,
      where?: LlmPriceUpdateWhere,
    ): Effect.Effect<LlmPrice | ReadonlyArray<LlmPrice>> {
      return updateGiven(given, where)
    }

    return {
      getOne: Effect.fn('LlmPriceRepository.getOne')(function* (where) {
        const rows = yield* DbQuery.orDie(
          db
            .select()
            .from(llmPrices)
            .where(DbFilter.encode(llmPrices, Where.encode(where)))
            .limit(1),
        )
        const found = yield* SchemaRowCodec.decodeOne(LlmPrice)(Arr.head(rows))
        return yield* Effect.fromOption(
          found,
          () => new LlmPriceNotFoundError({ model: where.model }),
        )
      }),
      insert: Effect.fn('LlmPriceRepository.insert')(function* <
        G extends LlmPriceInsert | ReadonlyArray<LlmPriceInsert>,
      >(given: G): Effect.fn.Return<G> {
        const rows = yield* Effect.forEach(Arr.ensure(given), (price) =>
          SchemaRowCodec.encodeInsert(LlmPrice)(price),
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* DbQuery.orDie(db.insert(llmPrices).values(rows))
        }
        return given
      }),
      select: Effect.fn('LlmPriceRepository.select')(
        () => db.select().from(llmPrices),
        DbQuery.orDie,
        Effect.flatMap((rows) => SchemaRowCodec.decodeMany(LlmPrice)(rows)),
      ),
      update,
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
