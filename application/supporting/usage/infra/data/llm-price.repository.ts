import { Array as Arr, Context, Data, Effect, Layer, Predicate, Struct, type Types } from 'effect'

import { DatabaseClient, llmPrices, Where } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'
import { type InsertOf, SchemaRowCodec } from '@app-template/packages/schema'

import { LlmPrice, LlmPriceNotFoundError } from '#usage/domain/llm-price/llm-price.model'

/** A price an insert stores, whole, as no read fills any of it. */
export type LlmPriceInsert = InsertOf<typeof LlmPrice>

/** A model's price, its one row. */
export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>

/** The prices an update wrote no row of: each gone. */
export class LlmPricesNotUpdatedError extends Data.TaggedError('LlmPricesNotUpdatedError')<{
  readonly missed: ReadonlyArray<Pick<LlmPrice, 'id'>>
}> {
  override get message() {
    const prices = Arr.map(this.missed, ({ id }) => id)
    return `no row updated of price ${Arr.join(prices, ', ')}`
  }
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
     * Writes the price's four token prices on its own row, found by its id, and returns the price
     * with `updatedAt` moved to now; dies of `LlmPricesNotUpdatedError` when it writes nothing.
     *
     * A list is one statement a price, one after another, so of one price given twice the later is
     * stored. A miss stops none after it; the update then dies once, naming each it missed: the
     * others stay written, unless the caller's transaction rolls them back. A statement the
     * database refuses ends the list there, by its own defect, with no miss named.
     */
    readonly update: {
      (price: LlmPrice): Effect.Effect<LlmPrice>
      (prices: ReadonlyArray<LlmPrice>): Effect.Effect<ReadonlyArray<LlmPrice>>
    }
    /** The price of the model `where` names. */
    readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
    /** Every price, in no stated order. */
    readonly select: Effect.Effect<ReadonlyArray<LlmPrice>>
  }
>()('@app-template/application/supporting/usage/infra/data/LlmPriceRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    const updateOne = Effect.fnUntraced(function* (price: LlmPrice) {
      const { row, set } = yield* SchemaRowCodec.makeUpdate(LlmPrice)(price)

      yield* db
        .update(llmPrices)
        .set(Struct.omit(row, ['id']))
        .where(DbFilter.encode(llmPrices, Where.encode({ id: price.id })))
        .returning({ id: llmPrices.id })
        .pipe(
          DbQuery.orDie,
          Effect.filterOrFail(
            (rows) => Arr.isReadonlyArrayNonEmpty(rows),
            () => ({ id: price.id }),
          ),
        )
      return new LlmPrice({ ...price, updatedAt: set.updatedAt })
    })

    const updateGiven = Effect.fn('LlmPriceRepository.update')(
      function* (given: LlmPrice | ReadonlyArray<LlmPrice>) {
        if (Predicate.hasProperty(given, 'id')) return yield* updateOne(given)
        return yield* Effect.validate(given, (price) => updateOne(price), { concurrency: 1 })
      },
      Effect.mapError((missed) => new LlmPricesNotUpdatedError({ missed: Arr.ensure(missed) })),
      Effect.orDie,
    )

    function update(price: LlmPrice): Effect.Effect<LlmPrice>
    function update(prices: ReadonlyArray<LlmPrice>): Effect.Effect<ReadonlyArray<LlmPrice>>
    function update(
      given: LlmPrice | ReadonlyArray<LlmPrice>,
    ): Effect.Effect<LlmPrice | ReadonlyArray<LlmPrice>> {
      return updateGiven(given)
    }

    return {
      getOne: Effect.fn('LlmPriceRepository.getOne')(function* (where) {
        const rows = yield* db
          .select()
          .from(llmPrices)
          .where(DbFilter.encode(llmPrices, Where.encode(where)))
          .limit(1)
          .pipe(DbQuery.orDie)
        const found = yield* SchemaRowCodec.decodeOne(LlmPrice)(Arr.head(rows))
        return yield* Effect.fromOption(
          found,
          () => new LlmPriceNotFoundError({ model: where.model }),
        )
      }),
      insert: Effect.fn('LlmPriceRepository.insert')(function* <
        G extends LlmPriceInsert | ReadonlyArray<LlmPriceInsert>,
      >(given: G): Effect.fn.Return<G> {
        const rows = yield* Effect.forEach(
          Arr.ensure(given),
          (price) => SchemaRowCodec.encodeInsert(LlmPrice)(price),
          { concurrency: 1 },
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* db.insert(llmPrices).values(rows).pipe(DbQuery.orDie)
        }
        return given
      }),
      select: db
        .select()
        .from(llmPrices)
        .pipe(
          DbQuery.orDie,
          Effect.flatMap((rows) => SchemaRowCodec.decodeMany(LlmPrice)(rows)),
          Effect.withSpan('LlmPriceRepository.select'),
        ),
      update,
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
