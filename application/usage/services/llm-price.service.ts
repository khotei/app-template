import { Array as Arr, Context, Effect, Layer, Struct, type Types } from 'effect'

import { Where } from '@app-template/kernel/data'
import { RowCodec } from '@app-template/packages/schema'

import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import {
  LlmPrice,
  type LlmPriceFields,
  LlmPriceNotFoundError,
  LlmTokenPrices,
} from '#usage/domain/llm-price.model'

/** A model's price, its one row. */
export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>

/** The prices of the models `model` lists. */
export type LlmPriceManyWhere = { readonly model: ReadonlyArray<LlmPrice['model']> }

export class LlmPriceService extends Context.Service<
  LlmPriceService,
  {
    /** Stores the prices of models with none yet, in one statement. */
    readonly create: (
      prices: ReadonlyArray<typeof LlmPrice.jsonCreate.Type>,
    ) => Effect.Effect<ReadonlyArray<LlmPrice>>
    /** Writes each price's four token prices on its model's row and moves its `updatedAt`. */
    readonly update: (
      prices: ReadonlyArray<LlmPriceFields>,
    ) => Effect.Effect<ReadonlyArray<LlmPrice>>
    /** The price of the model `where` names, its one row. */
    readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
    readonly getMany: (where: LlmPriceManyWhere) => Effect.Effect<ReadonlyArray<LlmPrice>>
  }
>()('@app-template/application/usage/services/LlmPriceService', {
  make: Effect.gen(function* () {
    const prices = yield* LlmPriceRepository

    const create = Effect.fn('LlmPriceService.create')(function* (
      created: ReadonlyArray<typeof LlmPrice.jsonCreate.Type>,
    ) {
      const made = yield* Effect.forEach(created, (price) => RowCodec.makeInsert(LlmPrice)(price))

      if (Arr.isReadonlyArrayNonEmpty(made)) {
        yield* prices.insert(Arr.map(made, ({ row }) => row))
      }
      return Arr.map(made, ({ set }) => new LlmPrice(set))
    })

    const update = Effect.fn('LlmPriceService.update')((updated: ReadonlyArray<LlmPriceFields>) =>
      Effect.forEach(updated, (price) =>
        RowCodec.makeUpdate(LlmPrice)({
          id: price.id,
          ...Struct.pick(price, Struct.keys(LlmTokenPrices.fields)),
        }).pipe(
          Effect.tap(({ row }) => prices.update(row, Where.encode({ model: price.model }))),
          Effect.map(({ set }) => new LlmPrice({ ...price, ...set })),
        ),
      ),
    )

    const getOne = Effect.fn('LlmPriceService.getOne')(
      (where: LlmPriceWhere) => prices.selectOne(Where.encode(where)),
      Effect.flatMap((row) => RowCodec.decodeOne(LlmPrice)(row)),
      (found, where) =>
        Effect.flatMap(found, (price) =>
          Effect.fromOption(price, () => new LlmPriceNotFoundError({ model: where.model })),
        ),
    )

    const getMany = Effect.fn('LlmPriceService.getMany')(
      (where: LlmPriceManyWhere) => prices.selectMany(Where.encode(where)),
      Effect.flatMap((rows) => RowCodec.decodeMany(LlmPrice)(rows)),
    )

    return { create, update, getOne, getMany }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmPriceRepository.layer))
}
