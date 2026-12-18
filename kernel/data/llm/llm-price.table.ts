import { inArray, sql } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/effect-schema'
import { check, integer, snakeCase, text, uniqueIndex } from 'drizzle-orm/pg-core'

import { DbColumn } from '@app-template/packages/db'

/**
 * The models a price or a usage may name: each one the app has called, kept after the app stops
 * calling it, as stored rows still name it.
 */
export const llmPriceModels = ['claude-sonnet-5-5', 'claude-haiku-5-5'] as const

/** Each language model's price of a token, in billionths of a dollar: one row per model. */
export const llmPrices = snakeCase.table(
  'llm_prices',
  {
    id: DbColumn.id(),
    model: text().notNull(),
    inputNanousd: integer().notNull(),
    /** The 5-minute cache write, the only one the app asks for. */
    cacheWriteNanousd: integer().notNull(),
    cacheReadNanousd: integer().notNull(),
    outputNanousd: integer().notNull(),
    createdAt: DbColumn.createdAt(),
    updatedAt: DbColumn.updatedAt(),
  },
  (table) => [
    check('llm_prices_input_nanousd_check', sql`${table.inputNanousd} >= 0`),
    check('llm_prices_cache_write_nanousd_check', sql`${table.cacheWriteNanousd} >= 0`),
    check('llm_prices_cache_read_nanousd_check', sql`${table.cacheReadNanousd} >= 0`),
    check('llm_prices_output_nanousd_check', sql`${table.outputNanousd} >= 0`),
    check('llm_prices_model_check', inArray(table.model, llmPriceModels)),
    // One row per model, changed in place: two imports at once cannot both create one.
    uniqueIndex('llm_prices_model_index').on(table.model),
  ],
)

export const LlmPriceColumns = createSelectSchema(llmPrices)
export type LlmPriceColumns = typeof LlmPriceColumns.Type
