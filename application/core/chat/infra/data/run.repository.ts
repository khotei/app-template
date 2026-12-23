import { count, type TableFilter } from 'drizzle-orm'

import {
  Array as Arr,
  Context,
  Effect,
  Layer,
  Option,
  Predicate,
  Schema,
  Struct,
  type Types,
} from 'effect'

import { DatabaseClient, runs, Where, type WhereValue } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'
import { SchemaRowCodec } from '@app-template/packages/schema'

import type { RunFields } from '#chat/domain/run/run-factory'
import { Run, RunNotFoundError } from '#chat/domain/run/run.model'

/** A count names the user whose Runs it counts, narrowed by their statuses. */
export type RunsWhere = Types.Simplify<
  Pick<Run, 'userId'> & { readonly status?: WhereValue<Run['status']> }
>

/** The statuses a read narrows to: left out while it reads any, required once it names fewer. */
type RunStatusWhere<S extends Run['status']> = [Run['status']] extends [S]
  ? { readonly status?: ReadonlyArray<S> }
  : { readonly status: ReadonlyArray<S> }

/** A Run of a user's chat by its id or by the user message it answers, narrowed by its statuses. */
export type RunWhere<S extends Run['status'] = Run['status']> = RunStatusWhere<S> &
  (
    | Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>
    | Types.Simplify<Pick<Run, 'chatId' | 'userId' | 'userMessageId'>>
  )

/** The Run an update writes, by its id alone, guarded on the statuses it may still be in. */
export type RunUpdateWhere = Types.Simplify<
  Pick<Run, 'id'> & { readonly status?: ReadonlyArray<Run['status']> }
>

/** Whether a Run is in one of `statuses`; any Run when none are named. */
const hasStatusIn =
  <S extends Run['status']>(statuses: ReadonlyArray<S> | undefined) =>
  (run: Run): run is (typeof Run.cases)[S]['Type'] =>
    Predicate.isUndefined(statuses) || Run.isAnyOf(statuses)(run)

export class RunRepository extends Context.Service<
  RunRepository,
  {
    /**
     * Stores the Run `fields` make, its id and times minted here, and returns it as the variant
     * its status names; dies when its chat already has an active Run, or on a column the database
     * refuses for that status.
     */
    readonly insert: <F extends RunFields>(
      fields: F,
    ) => Effect.Effect<(typeof Run.cases)[F['status']]['Type']>
    /**
     * Writes `set`'s columns, `updatedAt` moved to now, on the Run `where` names while it is in one
     * of `where`'s statuses, and returns the Run as stored, the variant of `set`'s status; dies
     * when it writes nothing.
     */
    readonly update: <T extends Run>(
      set: T,
      where: RunUpdateWhere,
    ) => Effect.Effect<(typeof Run.cases)[T['status']]['Type']>
    /** The Run `where` names, as the variant of a status `where` lists. */
    readonly getOne: <S extends Run['status'] = Run['status']>(
      where: RunWhere<S>,
    ) => Effect.Effect<(typeof Run.cases)[S]['Type'], RunNotFoundError>
    /** How many Runs `where` selects. */
    readonly count: (where: RunsWhere) => Effect.Effect<number>
  }
>()('@app-template/application/core/chat/infra/data/RunRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    const selectFirst = (filter: TableFilter<typeof runs>) =>
      db.select().from(runs).where(DbFilter.encode(runs, filter)).limit(1)

    return {
      count: Effect.fn('RunRepository.count')(
        (where) =>
          db
            .select({ count: count() })
            .from(runs)
            .where(DbFilter.encode(runs, Where.encode(where))),
        // A count with no `GROUP BY` returns one row.
        Effect.map((rows) => Arr.getUnsafe(rows, 0).count),
        DbQuery.orDie,
      ),
      getOne: Effect.fn('RunRepository.getOne')(function* <S extends Run['status'] = Run['status']>(
        where: RunWhere<S>,
      ) {
        // WORKAROUND(no issue): Drizzle's filter type does not resolve over a generic status, so the
        // where is widened to every status; remove once `Where.encode(where)` compiles over `S`.
        const read: RunWhere = where
        const rows = yield* DbQuery.orDie(selectFirst(Where.encode(read)))
        const found = yield* SchemaRowCodec.decodeUnknownOne(
          Run.pipe(Schema.refine(hasStatusIn(where.status))),
        )(Arr.head(rows))
        return yield* Effect.fromOption(
          found,
          () =>
            new RunNotFoundError({
              where: Predicate.hasProperty(where, 'id')
                ? { id: where.id }
                : { userMessageId: where.userMessageId },
            }),
        )
      }),
      insert: Effect.fn('RunRepository.insert')(function* <F extends RunFields>(fields: F) {
        const { row } = yield* SchemaRowCodec.makeInsert(Run.cases[fields.status])(fields)

        yield* DbQuery.orDie(db.insert(runs).values(row))
        // WORKAROUND(no issue): no constructor picked by a generic status compiles (`new
        // Run.cases[s](set)` is TS2351, `.make(set)` TS2684), so the stored row is decoded by the
        // variant its status picks; remove once either call compiles over `F['status']`.
        const made = yield* SchemaRowCodec.decodeUnknownOne(Run.cases[fields.status])(
          Option.some(row),
        )
        return yield* Effect.fromOption(made).pipe(Effect.orDie)
      }),
      update: Effect.fn('RunRepository.update')(function* <T extends Run>(
        set: T,
        where: RunUpdateWhere,
      ) {
        const { row } = yield* SchemaRowCodec.makeUpdate(Run.cases[set.status])(set)

        const rows = yield* DbQuery.orDie(
          db
            .update(runs)
            .set(Struct.omit(row, ['id']))
            .where(DbFilter.encode(runs, Where.encode(where)))
            .returning(),
        )
        const written = yield* SchemaRowCodec.decodeUnknownOne(Run.cases[set.status])(
          Arr.head(rows),
        )
        return yield* Effect.fromOption(written).pipe(Effect.orDie)
      }),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
