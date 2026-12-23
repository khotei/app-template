import { count, type TableFilter } from 'drizzle-orm'

import { Array as Arr, Context, Effect, Layer, Schema, Struct, type Types } from 'effect'

import { DatabaseClient, runs, Where, type WhereValue } from '@app-template/kernel/data'
import { DbFilter, DbQuery } from '@app-template/packages/db'
import { SchemaRowCodec } from '@app-template/packages/schema'

import type { QueuedRunFields, RunMove } from '#chat/domain/run/run-factory'
import {
  ActiveRun,
  CompletedRun,
  FailedRun,
  QueuedRun,
  Run,
  RunNotFoundError,
  StartedRun,
} from '#chat/domain/run/run.model'

/** A count names the user whose Runs it counts, narrowed by their statuses. */
export type RunsWhere = Types.Simplify<
  Pick<Run, 'userId'> & { readonly status?: WhereValue<Run['status']> }
>

/** A Run by its id, in its chat, of its user. */
export type RunWhere = Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

/** The active Run a reply reads: the user message's, in its chat, of its user. */
export type ActiveRunWhere = Types.Simplify<Pick<ActiveRun, 'chatId' | 'userId' | 'userMessageId'>>

/** The variants a move makes, each written by an update of its own columns. */
const MovedRun = Schema.toTaggedUnion('status')(Schema.Union([StartedRun, CompletedRun, FailedRun]))

/** What `RunRepository` builds its statements from. */
export class RunStatement {
  /** The columns an update may write. */
  static readonly setColumns = [
    'status',
    'failure',
    'assistantMessageId',
    'usage',
    'updatedAt',
  ] as const satisfies ReadonlyArray<keyof typeof runs.$inferInsert>

  /**
   * The update of `move`: `to`'s own columns and `updatedAt` moved to now, never its id, under the
   * id and the status `from` was read in; with `to` as it is once written.
   */
  static readonly move = Effect.fnUntraced(function* ({ from, to }: RunMove) {
    const {
      moved,
      row,
    }: { readonly moved: RunMove['to']; readonly row: Partial<typeof runs.$inferInsert> } =
      yield* MovedRun.match(to, {
        completed: (completed) =>
          SchemaRowCodec.makeUpdate(CompletedRun)(
            Struct.pick(completed, ['assistantMessageId', 'id', 'status', 'usage']),
          ).pipe(
            Effect.map(({ row, set }) => ({
              moved: new CompletedRun({ ...completed, updatedAt: set.updatedAt }),
              row,
            })),
          ),
        failed: (failed) =>
          SchemaRowCodec.makeUpdate(FailedRun)(
            Struct.pick(failed, ['failure', 'id', 'status']),
          ).pipe(
            Effect.map(({ row, set }) => ({
              moved: new FailedRun({ ...failed, updatedAt: set.updatedAt }),
              row,
            })),
          ),
        started: (started) =>
          SchemaRowCodec.makeUpdate(StartedRun)(Struct.pick(started, ['id', 'status'])).pipe(
            Effect.map(({ row, set }) => ({
              moved: new StartedRun({ ...started, updatedAt: set.updatedAt }),
              row,
            })),
          ),
      })
    return {
      moved,
      set: Struct.pick(row, RunStatement.setColumns),
      where: Where.encode({ id: from.id, status: from.status }),
    }
  })
}

export class RunRepository extends Context.Service<
  RunRepository,
  {
    /**
     * Stores the Run `fields` make, its id and times minted here, and returns it; dies when its chat
     * already has an active Run.
     */
    readonly insert: (fields: QueuedRunFields) => Effect.Effect<QueuedRun>
    /**
     * Writes `to` over `from` by `to`'s own columns, `updatedAt` moved to now, under the status
     * `from` was read in, and returns `to` as written; dies when a rival moved the Run meanwhile.
     */
    readonly move: (move: RunMove) => Effect.Effect<RunMove['to']>
    /** The Run `where` names, as the variant its status makes it. */
    readonly getOne: (where: RunWhere) => Effect.Effect<Run, RunNotFoundError>
    /**
     * The queued or started Run of the user message `where` names; a Run settled or missing fails
     * `RunNotFoundError`.
     */
    readonly getActive: (where: ActiveRunWhere) => Effect.Effect<ActiveRun, RunNotFoundError>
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
      getActive: Effect.fn('RunRepository.getActive')(function* (where) {
        const rows = yield* DbQuery.orDie(
          selectFirst(Where.encode({ ...where, status: ActiveRun.discriminants })),
        )
        // The read names the active statuses, so a settled Run is not found.
        const found = yield* SchemaRowCodec.decodeUnknownOne(ActiveRun)(Arr.head(rows))
        return yield* Effect.fromOption(
          found,
          () => new RunNotFoundError({ where: { userMessageId: where.userMessageId } }),
        )
      }),
      getOne: Effect.fn('RunRepository.getOne')(function* (where) {
        const rows = yield* DbQuery.orDie(selectFirst(Where.encode(where)))
        const found = yield* SchemaRowCodec.decodeUnknownOne(Run)(Arr.head(rows))
        return yield* Effect.fromOption(
          found,
          () => new RunNotFoundError({ where: { id: where.id } }),
        )
      }),
      insert: Effect.fn('RunRepository.insert')(function* (fields) {
        const { row, set } = yield* SchemaRowCodec.makeInsert(QueuedRun)(fields)

        yield* DbQuery.orDie(db.insert(runs).values(row))
        return new QueuedRun(set)
      }),
      move: Effect.fn('RunRepository.move')(function* (move) {
        const { moved, set, where } = yield* RunStatement.move(move)

        yield* db
          .update(runs)
          .set(set)
          .where(DbFilter.encode(runs, where))
          .returning({ id: runs.id })
          .pipe(
            Effect.filterOrFail((rows) => Arr.isReadonlyArrayNonEmpty(rows)),
            DbQuery.orDie,
          )
        return moved
      }),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
