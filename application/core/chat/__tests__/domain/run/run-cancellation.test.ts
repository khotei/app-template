import { assert, describe, it } from '@effect/vitest'
import { type DateTime, Effect } from 'effect'

import { assertSchemaEquals, epoch } from '@app-template/packages/testing'

import { RunCancellation } from '#chat/domain/run/run-cancellation'
import { type Run, RunFinishedError } from '#chat/domain/run/run.model'
import {
  cancelledRun,
  completedRun,
  failedRun,
  overdueAt,
  queuedRun,
  startedRun,
} from '#testing/chat/chat.test-fixture'

describe('RunCancellation.cancelRun', () => {
  it.effect.each<{ readonly run: Run }>([{ run: queuedRun }, { run: startedRun }])(
    'answers a $run.status Run cancelled, all else kept',
    ({ run }) =>
      Effect.gen(function* () {
        const cancelled = yield* RunCancellation.cancelRun(run, epoch)

        assert.deepStrictEqual(cancelled, cancelledRun)
      }),
  )

  it.effect.each<{ readonly at: DateTime.Utc; readonly name: string; readonly run: Run }>([
    { at: epoch, name: 'a completed Run', run: completedRun },
    { at: epoch, name: 'a failed Run', run: failedRun },
    { at: epoch, name: 'a cancelled Run', run: cancelledRun },
    { at: overdueAt, name: 'an overdue Run', run: queuedRun },
  ])('refuses $name with RunFinishedError, naming it', ({ at, run }) =>
    Effect.gen(function* () {
      const error = yield* RunCancellation.cancelRun(run, at).pipe(Effect.flip)

      assertSchemaEquals(RunFinishedError, error, new RunFinishedError({ id: run.id }))
    }),
  )
})
