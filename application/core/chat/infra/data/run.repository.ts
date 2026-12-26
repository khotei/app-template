import { count } from 'drizzle-orm'

import {
  Array as Arr,
  Context,
  Data,
  Effect,
  Layer,
  Option,
  Predicate,
  Struct,
  type Types,
  UndefinedOr,
} from 'effect'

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

/** One Run of a list an update writes, under the statuses its own row may still be in. */
export interface RunUpdate<T extends Run = Run> {
  readonly run: T
  readonly where: RunUpdateWhere
}

/** The Runs an update wrote no row of: each gone, or in none of the statuses `where` states. */
export class RunsNotUpdatedError extends Data.TaggedError('RunsNotUpdatedError')<{
  readonly missed: ReadonlyArray<
    Types.Simplify<Pick<Run, 'id'> & { readonly where?: RunUpdateWhere }>
  >
}> {
  override get message() {
    const runs = Arr.map(this.missed, ({ id, where }) =>
      UndefinedOr.match(where, {
        onDefined: ({ status }) => `${id} (while ${Arr.join(status, ' or ')})`,
        onUndefined: () => id,
      }),
    )
    return `no row updated of Run ${Arr.join(runs, ', ')}`
  }
}

/** The variant of the status `T` holds. */
export type RunOf<T extends Run> = Extract<Run, { readonly status: T['status'] }>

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
     * now, and dies of `RunsNotUpdatedError` when it writes nothing.
     *
     * A list is one statement a Run, one after another, so of one Run given twice the later is
     * stored; each under `where` or, where the list pairs each Run with one, under its own. A miss
     * stops none after it; the update then dies once, naming each it missed: the others stay
     * written, unless the caller's transaction rolls them back. A statement the database refuses
     * ends the list there, by its own defect, with no miss named.
     */
    readonly update: {
      <T extends Run>(run: T, where?: RunUpdateWhere): Effect.Effect<RunOf<T>>
      <T extends ReadonlyArray<Run>>(updates: {
        readonly [K in keyof T]: RunUpdate<T[K]>
      }): Effect.Effect<ReadonlyArray<RunOf<T[number]>>>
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

    const updateOne = Effect.fnUntraced(function* <T extends Run>(
      run: T,
      where: RunUpdateWhere | undefined,
    ) {
      const { row } = yield* SchemaRowCodec.makeUpdate(Run.cases[run.status])(run)

      const rows = yield* db
        .update(runs)
        .set(Struct.omit(row, ['id']))
        .where(DbFilter.encode(runs, Where.encode({ ...where, id: run.id })))
        .returning()
        .pipe(DbQuery.orDie)
      const written = yield* SchemaRowCodec.decodeUnknownOne(Run)(Arr.head(rows))
      return yield* Effect.fromOption(
        Option.filter(written, (stored) => Run.isAnyOf([Struct.get(run, 'status')])(stored)),
        () => ({ id: run.id, ...UndefinedOr.map(where, (stated) => ({ where: stated })) }),
      )
    })

    const updateGiven = Effect.fn('RunRepository.update')(
      function* <T extends Run>(
        given: ReadonlyArray<RunUpdate<T> | T> | T,
        where: RunUpdateWhere | undefined,
      ) {
        if (Predicate.hasProperty(given, 'id')) return yield* updateOne(given, where)
        return yield* Effect.validate(
          given,
          (listed) => {
            if (Predicate.hasProperty(listed, 'run')) return updateOne(listed.run, listed.where)
            return updateOne(listed, where)
          },
          { concurrency: 1 },
        )
      },
      Effect.mapError((missed) => new RunsNotUpdatedError({ missed: Arr.ensure(missed) })),
      Effect.orDie,
    )

    function update<T extends Run>(run: T, where?: RunUpdateWhere): Effect.Effect<RunOf<T>>
    function update<T extends ReadonlyArray<Run>>(updates: {
      readonly [K in keyof T]: RunUpdate<T[K]>
    }): Effect.Effect<ReadonlyArray<RunOf<T[number]>>>
    function update<T extends Run>(
      runs: ReadonlyArray<T>,
      where?: RunUpdateWhere,
    ): Effect.Effect<ReadonlyArray<RunOf<T>>>
    function update<T extends Run>(
      given: ReadonlyArray<RunUpdate<T> | T> | T,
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
        const rows = yield* db
          .select()
          .from(runs)
          .where(DbFilter.encode(runs, Where.encode(where)))
          .limit(1)
          .pipe(DbQuery.orDie)
        const found = yield* SchemaRowCodec.decodeUnknownOne(Run)(Arr.head(rows))
        return yield* Effect.fromOption(
          found,
          () => new RunNotFoundError({ where: { id: where.id } }),
        )
      }),
      insert: Effect.fn('RunRepository.insert')(function* <
        G extends ReadonlyArray<RunInsert> | RunInsert,
      >(given: G): Effect.fn.Return<G> {
        const rows = yield* Effect.forEach(
          Arr.ensure(given),
          (run) => SchemaRowCodec.encodeInsert(Run)(run),
          { concurrency: 1 },
        )

        if (Arr.isReadonlyArrayNonEmpty(rows)) {
          yield* db.insert(runs).values(rows).pipe(DbQuery.orDie)
        }
        return given
      }),
      update,
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
