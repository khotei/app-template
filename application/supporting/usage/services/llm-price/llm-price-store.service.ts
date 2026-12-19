import { Array as Arr, Context, Effect, Layer, Struct, type Types } from 'effect'

import { Where } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import {
  type LlmModelPrice,
  LlmPrice,
  LlmPriceNotFoundError,
  LlmTokenPrices,
} from '#usage/domain/llm-price/llm-price.model'

/** A model's price, its one row. */
export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>

export class LlmPriceStore extends Context.Service<
  LlmPriceStore,
  {
    /** Stores the prices of models with none yet, in one statement. */
    readonly create: (
      prices: ReadonlyArray<LlmModelPrice>,
    ) => Effect.Effect<ReadonlyArray<LlmPrice>>
    /** Writes each price's four token prices on its model's row and moves its `updatedAt`. */
    readonly update: (
      prices: ReadonlyArray<LlmModelPrice>,
    ) => Effect.Effect<ReadonlyArray<LlmPrice>, LlmPriceNotFoundError>
    /** The price of the model `where` names, its one row. */
    readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
    /** Every model's price. */
    readonly list: () => Effect.Effect<ReadonlyArray<LlmPrice>>
  }
>()('@app-template/application/supporting/usage/services/llm-price/LlmPriceStore', {
  make: Effect.gen(function* () {
    const prices = yield* LlmPriceRepository

    const create = Effect.fn('LlmPriceStore.create')(function* (
      created: ReadonlyArray<LlmModelPrice>,
    ) {
      const made = yield* Effect.forEach(created, (price) =>
        SchemaRowCodec.makeInsert(LlmPrice)(price),
      )

      if (Arr.isReadonlyArrayNonEmpty(made)) {
        yield* prices.insert(Arr.map(made, ({ row }) => row))
      }
      return Arr.map(made, ({ set }) => new LlmPrice(set))
    })

    const getOne = Effect.fn('LlmPriceStore.getOne')(
      (where: LlmPriceWhere) => prices.selectOne(Where.encode(where)),
      Effect.flatMap((row) => SchemaRowCodec.decodeOne(LlmPrice)(row)),
      (found, where) =>
        Effect.flatMap(found, (price) =>
          Effect.fromOption(price, () => new LlmPriceNotFoundError({ model: where.model })),
        ),
    )

    const update = Effect.fn('LlmPriceStore.update')((updated: ReadonlyArray<LlmModelPrice>) =>
      Effect.forEach(updated, (price) =>
        Effect.gen(function* () {
          const stored = yield* getOne({ model: price.model })
          const { set, row } = yield* SchemaRowCodec.makeUpdate(LlmPrice)({
            id: stored.id,
            ...Struct.pick(price, Struct.keys(LlmTokenPrices.fields)),
          })

          yield* prices.update(row, Where.encode({ model: price.model }))
          return new LlmPrice({ ...stored, ...set })
        }),
      ),
    )

    const list = Effect.fn('LlmPriceStore.list')(
      () => prices.selectMany(),
      Effect.flatMap((rows) => SchemaRowCodec.decodeMany(LlmPrice)(rows)),
    )

    return { create, getOne, list, update }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmPriceRepository.layer))
}
