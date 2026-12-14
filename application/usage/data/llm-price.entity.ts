import type { TableFilter } from 'drizzle-orm'
import type { Types } from 'effect'
import type { RequireAtLeastOne, SetRequired } from 'type-fest'

import type { LlmPriceColumns, llmPrices } from '@app-template/kernel/data'
import type { Keyed } from '@app-template/packages/db'

/** A price nests nothing, so every read returns its `LlmPriceColumns`. A write finds its row by its model. */
export type LlmPriceEntityWhere = Keyed<TableFilter<typeof llmPrices>, LlmPriceColumns, 'model'>

/** A read finds the row of a model. */
export type LlmPriceEntitySelectWhere = Types.Simplify<
  SetRequired<TableFilter<typeof llmPrices>, 'model'>
>

/** What `LlmPriceRepository` builds its statements from. */
export class LlmPriceStatement {
  /** The columns an update may write. */
  static readonly setColumns = [
    'inputNanousd',
    'cacheWriteNanousd',
    'cacheReadNanousd',
    'outputNanousd',
    'updatedAt',
  ] as const satisfies ReadonlyArray<keyof LlmPriceColumns>
}

/** What an update is handed: the columns it writes, and the row's key it leaves as it is. */
export type LlmPriceEntitySet = Types.Simplify<
  Partial<Pick<LlmPriceColumns, 'id'>> &
    RequireAtLeastOne<Pick<LlmPriceColumns, (typeof LlmPriceStatement.setColumns)[number]>>
>
