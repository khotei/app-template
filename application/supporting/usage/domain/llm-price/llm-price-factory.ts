import { SchemaModel } from '@app-template/packages/schema'

import { type LlmModelPrice, LlmPrice } from '#usage/domain/llm-price/llm-price.model'

/** Prices to store, each made from a listed one. It checks nothing and stores nothing. */
export class LlmPriceFactory {
  /** The id and times of a new price, other ones each time it runs. */
  static readonly generateFields = SchemaModel.generateFields(LlmPrice)

  /**
   * The price of the model `listed` names, its id and times those of `fields`: generated for a new
   * price, the stored price's own for one that changed.
   */
  static readonly buildLlmPrice = (
    listed: LlmModelPrice,
    fields: Pick<LlmPrice, 'createdAt' | 'id' | 'updatedAt'>,
  ): LlmPrice => new LlmPrice({ ...fields, ...listed })
}
