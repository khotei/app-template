import { Cause, Effect, Schema, Struct } from 'effect'

import { Where } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { RunFactory, type RunMove } from '#chat/domain/run/run-factory'
import {
  CompletedRun,
  FailedRun,
  type QueuedRun,
  type Run,
  StartedRun,
} from '#chat/domain/run/run.model'
import type { RunRepository } from '#chat/infra/data/run.repository'

/** The variants a move makes, each written by an update of its own columns. */
const MovedRun = Schema.toTaggedUnion('status')(Schema.Union([StartedRun, CompletedRun, FailedRun]))

/** The writes of a Run's moves, each under the status the Run was read in. */
export class RunWrite {
  /**
   * Writes `to` over `from`, as read, by `to`'s own columns; a Run a rival moved meanwhile makes
   * the write die.
   */
  static readonly move = Effect.fn('RunWrite.move')(function* (
    runs: RunRepository['Service'],
    { from, to }: RunMove,
  ): Effect.fn.Return<RunMove['to']> {
    const { row, run } = yield* MovedRun.match(to, {
      completed: (completed) =>
        SchemaRowCodec.makeUpdate(CompletedRun)(
          Struct.pick(completed, ['assistantMessageId', 'id', 'status', 'usage']),
        ).pipe(
          Effect.map(({ row, set }) => ({ row, run: new CompletedRun({ ...completed, ...set }) })),
        ),
      failed: (failed) =>
        SchemaRowCodec.makeUpdate(FailedRun)(Struct.pick(failed, ['failure', 'id', 'status'])).pipe(
          Effect.map(({ row, set }) => ({ row, run: new FailedRun({ ...failed, ...set }) })),
        ),
      started: (started) =>
        SchemaRowCodec.makeUpdate(StartedRun)(Struct.pick(started, ['id', 'status'])).pipe(
          Effect.map(({ row, set }) => ({ row, run: new StartedRun({ ...started, ...set }) })),
        ),
    })

    yield* runs.update(row, Where.encode({ id: from.id, status: from.status }))
    return run
  })

  /**
   * Piped on the send of the event that announces `queued`, after its commit, so every delivery
   * finds it: unheard, the Run would stay queued, so SQS's refusal fails that Run alone, with its
   * full text; one a worker settled meanwhile, as SQS took the event after all, dies on the
   * write's guard.
   */
  static readonly failOnRefusal =
    (runs: RunRepository['Service'], queued: QueuedRun) =>
    <E>(sent: Effect.Effect<void, E>): Effect.Effect<Run> =>
      sent.pipe(
        Effect.as<Run>(queued),
        Effect.catch((error) =>
          RunWrite.move(runs, { from: queued, to: RunFactory.fail(queued, Cause.fail(error)) }),
        ),
      )
}
