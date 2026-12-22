import { count, type TableFilter } from 'drizzle-orm'
import type { RequireAtLeastOne } from 'type-fest'

import { Array as Arr, Context, Effect, Layer, type Option, Struct, type Types } from 'effect'

import {
  type activeRunStatuses,
  DatabaseClient,
  type RunColumns,
  runs,
} from '@app-template/kernel/data'
import { DbFilter, DbQuery, type Keyed } from '@app-template/packages/db'

/** A read names the user whose Runs it reads, narrowed by the rest. */
export type RunEntitySelectWhere = Keyed<TableFilter<typeof runs>, RunColumns, 'userId'>

/**
 * A write names its Run and the active status it was read in, so a rival's move makes it die; a
 * settled Run is never moved.
 */
export type RunEntityWhere = Keyed<
  Keyed<TableFilter<typeof runs>, RunColumns, 'id'>,
  { readonly status: (typeof activeRunStatuses)[number] },
  'status'
>

/** The columns an update may write. */
const setColumns = [
  'status',
  'failure',
  'assistantMessageId',
  'usage',
  'updatedAt',
] as const satisfies ReadonlyArray<keyof RunColumns>

/** What an update is handed: the columns it writes, and the row's key it leaves as it is. */
export type RunEntitySet = Types.Simplify<
  Partial<Pick<RunColumns, 'id'>> & RequireAtLeastOne<Pick<RunColumns, (typeof setColumns)[number]>>
>

export class RunRepository extends Context.Service<
  RunRepository,
  {
    /** Dies when the Run is active and its chat already has one. */
    readonly insert: (run: RunColumns) => Effect.Effect<void>
    /** Writes the fields of `set` a Run may change where `where` holds; dies when it writes nothing. */
    readonly update: (set: RunEntitySet, where: RunEntityWhere) => Effect.Effect<void>
    /** Returns the Run where `where` holds, its row alone. */
    readonly selectOne: (where: RunEntitySelectWhere) => Effect.Effect<Option.Option<RunColumns>>
    /** How many Runs `where` selects. */
    readonly count: (where: RunEntitySelectWhere) => Effect.Effect<number>
  }
>()('@app-template/application/core/chat/infra/data/RunRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      count: Effect.fn('RunRepository.count')(
        (where) => db.select({ count: count() }).from(runs).where(DbFilter.encode(runs, where)),
        // A count with no `GROUP BY` returns one row.
        Effect.map((rows) => Arr.getUnsafe(rows, 0).count),
        DbQuery.orDie,
      ),
      insert: Effect.fn('RunRepository.insert')(
        (run) => db.insert(runs).values(run),
        DbQuery.orDie,
      ),
      selectOne: Effect.fn('RunRepository.selectOne')(
        (where) => db.select().from(runs).where(DbFilter.encode(runs, where)).limit(1),
        Effect.map((rows) => Arr.head(rows)),
        DbQuery.orDie,
      ),
      update: Effect.fn('RunRepository.update')(
        (set, where) =>
          db
            .update(runs)
            .set(Struct.pick(set, setColumns))
            .where(DbFilter.encode(runs, where))
            .returning({ id: runs.id }),
        Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
        Effect.asVoid,
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
