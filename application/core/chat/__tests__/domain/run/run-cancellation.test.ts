import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunCancellation } from '#chat/domain/run/run-cancellation'
import { type Run, RunFinishedError } from '#chat/domain/run/run.model'
import {
  cancelledRun,
  completedRun,
  failedRun,
  queuedRun,
  startedRun,
} from '#testing/chat/chat.test-fixture'

describe('RunCancellation.cancelRun', () => {
  it.effect.each<{ readonly run: Run }>([{ run: queuedRun }, { run: startedRun }])(
    'answers a $run.status Run cancelled, all else kept',
    ({ run }) =>
      Effect.gen(function* () {
        const cancelled = yield* RunCancellation.cancelRun(run)

        assert.deepStrictEqual(cancelled, cancelledRun)
      }),
  )

  it.effect.each<{ readonly run: Run }>([
    { run: completedRun },
    { run: failedRun },
    { run: cancelledRun },
  ])('refuses a $run.status Run with RunFinishedError, naming it', ({ run }) =>
    Effect.gen(function* () {
      const error = yield* RunCancellation.cancelRun(run).pipe(Effect.flip)

      assertSchemaEquals(RunFinishedError, error, new RunFinishedError({ id: run.id }))
    }),
  )
})
