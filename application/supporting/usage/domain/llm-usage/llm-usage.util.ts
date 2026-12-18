import { BigDecimal, Schema, SchemaTransformation } from 'effect'

import { SchemaId } from '@app-template/packages/schema'

export const LlmUsageId = SchemaId.build('LlmUsageId')
export type LlmUsageId = typeof LlmUsageId.Type

/**
 * The language models the app calls, each with a price in `llmPriceDefaults`; a new one is also a
 * migration of the tables' `model` checks.
 */
export const llmModels = ['claude-sonnet-5-5', 'claude-haiku-5-5'] as const

export const LlmModel = Schema.Literals(llmModels)
export type LlmModel = typeof LlmModel.Type

export const NonNegativeInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))

/** A sum of money in billionths of a dollar: a usage's cost and a token's price alike. */
export const Nanousd = NonNegativeInt

const nanousdPerUsd = BigDecimal.fromBigInt(1_000_000_000n)

/** A sum written in dollars (`"0.05"`), as the owner sets it, exact to the nanousd. */
export const NanousdFromUsd = Schema.BigDecimalFromString.pipe(
  Schema.decodeTo(
    Nanousd,
    SchemaTransformation.transform({
      decode: (usd) => BigDecimal.toNumberUnsafe(BigDecimal.multiply(usd, nanousdPerUsd)),
      encode: (nanousd) => BigDecimal.make(BigInt(nanousd), 9),
    }),
  ),
)
