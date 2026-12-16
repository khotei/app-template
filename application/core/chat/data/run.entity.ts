import type { TableFilter } from 'drizzle-orm'
import type { Types } from 'effect'
import type { RequireAtLeastOne } from 'type-fest'

import type { RunColumns, runs } from '@app-template/kernel/data'
import type { Keyed } from '@app-template/packages/db'

/** A Run nests nothing, so every read returns its `RunColumns`. A write finds its Run by the key. */
export type RunEntityWhere = Keyed<TableFilter<typeof runs>, RunColumns, 'id'>

/** A read finds its Run by the key, by its user message or by its user, narrowed by the rest. */
export type RunEntitySelectWhere = Keyed<
  TableFilter<typeof runs>,
  RunColumns,
  'id' | 'userMessageId' | 'userId'
>

/** What `RunRepository` builds its statements from. */
export class RunStatement {
  /** The columns an update may write. */
  static readonly setColumns = [
    'status',
    'failure',
    'assistantMessageId',
    'usage',
    'updatedAt',
  ] as const satisfies ReadonlyArray<keyof RunColumns>
}

/** What an update is handed: the columns it writes, and the row's key it leaves as it is. */
export type RunEntitySet = Types.Simplify<
  Partial<Pick<RunColumns, 'id'>> &
    RequireAtLeastOne<Pick<RunColumns, (typeof RunStatement.setColumns)[number]>>
>
