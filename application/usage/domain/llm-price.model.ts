import { Data, Schema, type Types } from 'effect'
import { Model } from 'effect/schema'

import { LlmPriceId } from '#usage/domain/llm-price.util'
import { LlmModel } from '#usage/domain/llm-usage.util'

const Nanousd = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))

/** What a token of each kind costs, in billionths of a dollar: what a usage is priced by. */
export const LlmTokenPrices = Schema.Struct({
  inputNanousd: Nanousd,
  /** The 5-minute cache write, the only one the app asks for. */
  cacheWriteNanousd: Nanousd,
  cacheReadNanousd: Nanousd,
  outputNanousd: Nanousd,
})
export type LlmTokenPrices = typeof LlmTokenPrices.Type

/**
 * A language model's price as `llm_prices` holds it, a row per price it ever had: the newest is
 * its price, and a new price is a new row, never an update.
 */
export class LlmPrice extends Model.Class<LlmPrice>('LlmPrice')({
  id: Model.UuidV7Insert(LlmPriceId),
  // Stored as text, as a usage's model is, so a new model needs no migration; a read decodes it.
  model: Schema.String.pipe(Schema.decodeTo(LlmModel), Model.FieldExcept(['update', 'jsonUpdate'])),
  ...LlmTokenPrices.fields,
  createdAt: Model.DateTimeInsertFromDate,
}) {}

/** A model's price, the newest of its rows. */
export type LlmPriceWhere = Types.Simplify<Pick<LlmPrice, 'model'>>

export class LlmPriceNotFoundError extends Data.TaggedError('LlmPriceNotFoundError')<{
  readonly model: LlmModel
}> {
  override get message() {
    return `no price of ${this.model}`
  }
}

/**
 * Each model's price from Anthropic's pricing page, Haiku's for a prompt up to 100 000 tokens: what
 * a usage is priced by while `llm_prices` holds no row of its model.
 */
export const llmPriceDefaults = {
  'claude-sonnet-5-5': {
    inputNanousd: 2_000,
    cacheWriteNanousd: 2_500,
    cacheReadNanousd: 100,
    outputNanousd: 10_000,
  },
  'claude-haiku-5-5': {
    inputNanousd: 100,
    cacheWriteNanousd: 125,
    cacheReadNanousd: 10,
    outputNanousd: 500,
  },
} as const satisfies Record<LlmModel, LlmTokenPrices>
