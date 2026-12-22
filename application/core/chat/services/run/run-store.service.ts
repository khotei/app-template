import { Context, Effect, Layer, type Types } from 'effect'

import { Where } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { Run, RunNotFoundError, type RunStatus } from '#chat/domain/run/run.model'
import { RunRepository } from '#chat/infra/data/run.repository'

/**
 * A Run as a read finds it: a user's by its id in its chat, which a call on a user's behalf
 * reads, or a user's message's in its chat in one of the statuses `status` lists, which its reply
 * reads.
 */
export type RunWhere =
  | Types.Simplify<
      Pick<Run, 'chatId' | 'userId' | 'userMessageId'> & {
        readonly status: ReadonlyArray<RunStatus>
      }
    >
  | Types.Simplify<Pick<Run, 'chatId' | 'id' | 'userId'>>

/** A user's Runs in one of the statuses `status` lists, as a count reads them. */
export type RunCountWhere = Types.Simplify<
  Pick<Run, 'userId'> & { readonly status: ReadonlyArray<RunStatus> }
>

/** A new Run's fields: it starts `queued`. */
export type RunCreate = Types.Simplify<
  Pick<Run, 'chatId' | 'userId' | 'userMessageId'> & {
    readonly status: Extract<RunStatus, 'queued'>
  }
>

export class RunStore extends Context.Service<
  RunStore,
  {
    readonly create: (fields: RunCreate) => Effect.Effect<Run>
    readonly getOne: (where: RunWhere) => Effect.Effect<Run, RunNotFoundError>
    /**
     * Writes `to` over the Run `from` holds and moves its `updatedAt`, under the status `from` was
     * read in, so a write that moved it since makes this one die.
     */
    readonly update: (from: Run, to: Run) => Effect.Effect<Run>
    readonly count: (where: RunCountWhere) => Effect.Effect<number>
  }
>()('@app-template/application/core/chat/services/run/RunStore', {
  make: Effect.gen(function* () {
    const runs = yield* RunRepository

    const create = Effect.fn('RunStore.create')(function* (fields: RunCreate) {
      const { set, row } = yield* SchemaRowCodec.makeInsert(Run)(fields)

      yield* runs.insert(row)
      return new Run(set)
    })

    const getOne = Effect.fn('RunStore.getOne')(
      (where: RunWhere) => runs.selectOne(Where.encode(where)),
      Effect.flatMap((row) => SchemaRowCodec.decodeOne(Run)(row)),
      // The error's schema keeps the key of `where` alone, dropping what narrowed it.
      (found, where) =>
        Effect.flatMap(found, (run) =>
          Effect.fromOption(run, () => new RunNotFoundError({ where })),
        ),
    )

    const update = Effect.fn('RunStore.update')(function* (from: Run, to: Run) {
      const { set, row } = yield* SchemaRowCodec.makeUpdate(Run)(to)

      yield* runs.update(row, Where.encode({ id: from.id, status: from.status }))
      return new Run({ ...to, ...set })
    })

    const count = Effect.fn('RunStore.count')((where: RunCountWhere) =>
      runs.count(Where.encode(where)),
    )

    return { count, create, getOne, update }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(RunRepository.layer))
}
