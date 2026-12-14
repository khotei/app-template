import { Context, Effect, Layer } from 'effect'

import { Where } from '@app-template/kernel/data'
import { RowCodec } from '@app-template/packages/schema'

import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import { LlmPrice, LlmPriceNotFoundError, type LlmPriceWhere } from '#usage/domain/llm-price.model'

export class LlmPriceService extends Context.Service<
  LlmPriceService,
  {
    /** Stores a new price of its model, which its reads take from then on. */
    readonly create: (price: typeof LlmPrice.jsonCreate.Type) => Effect.Effect<LlmPrice>
    /** The price of the model `where` names, its newest row. */
    readonly getOne: (where: LlmPriceWhere) => Effect.Effect<LlmPrice, LlmPriceNotFoundError>
  }
>()('@app-template/application/usage/services/LlmPriceService', {
  make: Effect.gen(function* () {
    const prices = yield* LlmPriceRepository

    const create = Effect.fn('LlmPriceService.create')(function* (
      price: typeof LlmPrice.jsonCreate.Type,
    ) {
      const { set, row } = yield* RowCodec.makeInsert(LlmPrice)(price)

      yield* prices.insert(row)
      return new LlmPrice(set)
    })

    const getOne = Effect.fn('LlmPriceService.getOne')(
      (where: LlmPriceWhere) => prices.selectOne(Where.encode(where)),
      Effect.flatMap((row) => RowCodec.decodeOne(LlmPrice)(row)),
      (found, where) =>
        Effect.flatMap(found, (price) =>
          Effect.fromOption(price, () => new LlmPriceNotFoundError({ model: where.model })),
        ),
    )

    return { create, getOne }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmPriceRepository.layer))
}
