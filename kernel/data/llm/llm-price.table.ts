import { sql } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/effect-schema'
import { check, index, integer, snakeCase, text } from 'drizzle-orm/pg-core'

import { DbColumn } from '@app-template/packages/db'

/**
 * Each language model's price of a token, in billionths of a dollar, a row per price it ever had:
 * a new price is a new row, never an update, so the newest row of a model is its price.
 */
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
  },
  (table) => [
    check('llm_prices_input_nanousd_check', sql`${table.inputNanousd} >= 0`),
    check('llm_prices_cache_write_nanousd_check', sql`${table.cacheWriteNanousd} >= 0`),
    check('llm_prices_cache_read_nanousd_check', sql`${table.cacheReadNanousd} >= 0`),
    check('llm_prices_output_nanousd_check', sql`${table.outputNanousd} >= 0`),
    // A model's price: its newest row. No unique index: two imports at once may both insert one
    // price, which the newest row still carries, and a price may return to an earlier one.
    index('llm_prices_model_created_at_index').on(table.model, table.createdAt.desc().nullsFirst()),
  ],
)

export const LlmPriceColumns = createSelectSchema(llmPrices)
export type LlmPriceColumns = typeof LlmPriceColumns.Type
