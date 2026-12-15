import { Schema } from 'effect'

import { SchemaId } from '@app-template/packages/schema'

export const LlmUsageId = SchemaId.build('LlmUsageId')
export type LlmUsageId = typeof LlmUsageId.Type

/** The language models the app calls, each with a price in `llmPriceDefaults`. */
export const llmModels = ['claude-sonnet-5-5', 'claude-haiku-5-5'] as const

export const LlmModel = Schema.Literals(llmModels)
export type LlmModel = typeof LlmModel.Type

export const NonNegativeInt = Schema.Int.check(Schema.isGreaterThanOrEqualTo(0))

/** A sum of money in billionths of a dollar: a usage's cost and a token's price alike. */
export const Nanousd = NonNegativeInt
