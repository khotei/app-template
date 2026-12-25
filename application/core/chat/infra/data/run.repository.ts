import { count } from 'drizzle-orm'

import { Array as Arr, Context, Effect, Layer, Option, Struct, type Types } from 'effect'

import { DatabaseClient, runs, Where, type WhereValue } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'
import { type InsertOf, SchemaRowCodec } from '@app-template/packages/schema'

import { Run, RunNotFoundError } from '#chat/domain/run/run.model'

/** A Run an insert stores, of any status. */
export type RunInsert = InsertOf<typeof Run>

/** A count names the user whose Runs it counts, narrowed by their statuses. */
export type RunsWhere = Types.Simplify<
  Pick<Run, 'userId'> & { readonly status?: WhereValue<Run['status']> }
>

/** A Run of a user's chat by its id. */
export type RunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

/** The statuses a Run's row may still be in for an update to write it, beside the Run's own id. */
export interface RunUpdateWhere {
  readonly status: ReadonlyArray<Run['status']>
}

/** The variant of the status `T` holds. */
type RunOf<T extends Run> = Extract<Run, { readonly status: T['status'] }>

export class RunRepository extends Context.Service<
  RunRepository,
  {
    /**
     * Stores the Run, of any status, or each of a list in one statement, and returns what it was
     * handed; dies, storing none, when a chat already has an active Run, or on a column the
     * database refuses for that status.
     */
    readonly insert: {
      <T extends RunInsert>(run: T): Effect.Effect<T>
      <T extends RunInsert>(runs: ReadonlyArray<T>): Effect.Effect<ReadonlyArray<T>>
    }
    /**
     * Writes the columns the Run's status fills on its own row, found by its id, while the row is in
     * one of `where`'s statuses, if it states them; returns the Run as stored, `updatedAt` moved to
     * now, and dies when it writes nothing. With no `where` it writes over a rival's move, but for a
     * Run the rival finished: the table's checks refuse it any other status, and the write dies.
     *
     * A list is one statement a Run, in its order, `where` holding for each; it dies at the first
     * that writes nothing, and only its caller's transaction takes back those before it.
     */
    readonly update: {
      <T extends Run>(run: T, where?: RunUpdateWhere): Effect.Effect<RunOf<T>>
      <T extends Run>(
        runs: ReadonlyArray<T>,
        where?: RunUpdateWhere,
      ): Effect.Effect<ReadonlyArray<RunOf<T>>>
    }
    readonly getOne: (where: RunWhere) => Effect.Effect<Run, RunNotFoundError>
    /** How many Runs `where` selects. */
    readonly count: (where: RunsWhere) => Effect.Effect<number>
  }
>()('@app-template/application/core/chat/infra/data/RunRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient

    const updateOne = Effect.fnUntraced(function* <T extends Run>(run: T, where?: RunUpdateWhere) {
      const { row } = yield* SchemaRowCodec.makeUpdate(Run.cases[run.status])(run)

      const rows = yield* DbQuery.orDie(
        db
          .update(runs)
          .set(Struct.omit(row, ['id']))
          .where(DbFilter.encode(runs, Where.encode({ ...where, id: run.id })))
          .returning(),
      )
      const written = yield* SchemaRowCodec.decodeUnknownOne(Run)(Arr.head(rows))
      return yield* Effect.fromOption(
        Option.filter(written, (stored) => Run.isAnyOf([Struct.get(run, 'status')])(stored)),
      ).pipe(Effect.orDie)
    })

    const updateGiven = Effect.fn('RunRepository.update')(function* <T extends Run>(
      given: ReadonlyArray<T> | T,
      where?: RunUpdateWhere,
    ) {
      if ('id' in given) return yield* updateOne(given, where)
      return yield* Effect.forEach(given, (run) => updateOne(run, where))
    })

    function update<T extends Run>(run: T, where?: RunUpdateWhere): Effect.Effect<RunOf<T>>
    function update<T extends Run>(
      runs: ReadonlyArray<T>,
      where?: RunUpdateWhere,
    ): Effect.Effect<ReadonlyArray<RunOf<T>>>
    function update<T extends Run>(
      given: ReadonlyArray<T> | T,
      where?: RunUpdateWhere,
    ): Effect.Effect<ReadonlyArray<RunOf<T>> | RunOf<T>> {
      return updateGiven(given, where)
    }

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
      getOne: Effect.fn('RunRepository.getOne')(function* (where) {
        const rows = yield* DbQuery.orDie(
          db
            .select()
            .from(runs)
            .where(DbFilter.encode(runs, Where.encode(where)))
            .limit(1),
        )
        const found = yield* SchemaRowCodec.decodeUnknownOne(Run)(Arr.head(rows))
        return yield* Effect.fromOption(
          found,
          () => new RunNotFoundError({ where: { id: where.id } }),
        )
      }),
      insert: Effect.fn('RunRepository.insert')(function* <
        G extends ReadonlyArray<RunInsert> | RunInsert,
      >(given: G): Effect.fn.Return<G> {
        const rows = yield* Effect.forEach(Arr.ensure(given), (run) =>
          SchemaRowCodec.encodeInsert(Run)(run),
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* DbQuery.orDie(db.insert(runs).values(rows))
        }
        return given
      }),
      update,
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
