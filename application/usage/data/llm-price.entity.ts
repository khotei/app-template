import type { TableFilter } from 'drizzle-orm'

import type { LlmPriceColumns, llmPrices } from '@app-template/kernel/data'
import type { Keyed } from '@app-template/packages/db'

/** A price nests nothing, so every read returns its `LlmPriceColumns`; a read finds a model's. */
export type LlmPriceEntityWhere = Keyed<TableFilter<typeof llmPrices>, LlmPriceColumns, 'model'>
