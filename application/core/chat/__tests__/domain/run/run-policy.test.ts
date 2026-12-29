import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunPolicy } from '#chat/domain/run/run-policy'
import { type Run, RunFinishedError } from '#chat/domain/run/run.model'
import {
  cancelledRun,
  completedRun,
  failedRun,
  queuedRun,
  startedRun,
} from '#testing/chat/chat.test-fixture'

describe('RunPolicy.isActive', () => {
  it.each<{ readonly run: Run; readonly active: boolean }>([
    { active: true, run: queuedRun },
    { active: true, run: startedRun },
    { active: false, run: completedRun },
    { active: false, run: failedRun },
    { active: false, run: cancelledRun },
  ])('is $active of a $run.status Run', ({ active, run }) => {
    assert.strictEqual(RunPolicy.isActive(run), active)
  })
})

describe('RunPolicy.isQueued', () => {
  it.each<{ readonly run: Run; readonly queued: boolean }>([
    { queued: true, run: queuedRun },
    { queued: false, run: startedRun },
    { queued: false, run: completedRun },
    { queued: false, run: failedRun },
    { queued: false, run: cancelledRun },
  ])('is $queued of a $run.status Run', ({ queued, run }) => {
    assert.strictEqual(RunPolicy.isQueued(run), queued)
  })
})

describe('RunPolicy.isStarted', () => {
  it.each<{ readonly run: Run; readonly started: boolean }>([
    { run: queuedRun, started: false },
    { run: startedRun, started: true },
    { run: completedRun, started: false },
    { run: failedRun, started: false },
    { run: cancelledRun, started: false },
  ])('is $started of a $run.status Run', ({ run, started }) => {
    assert.strictEqual(RunPolicy.isStarted(run), started)
  })
})

describe('RunPolicy.ensureStarted', () => {
  it.effect('passes a started Run, handing nothing back', () =>
    Effect.gen(function* () {
      assert.isUndefined(yield* RunPolicy.ensureStarted(startedRun))
    }),
  )

  it.effect.each<{ readonly run: Run }>([
    { run: queuedRun },
    { run: completedRun },
    { run: failedRun },
    { run: cancelledRun },
  ])('refuses a $run.status Run with RunFinishedError, naming it', ({ run }) =>
    Effect.gen(function* () {
      const error = yield* RunPolicy.ensureStarted(run).pipe(Effect.flip)

      assertSchemaEquals(RunFinishedError, error, new RunFinishedError({ id: run.id }))
    }),
  )
})

describe('RunPolicy.isRetryable', () => {
  it.each<{ readonly run: Run; readonly retryable: boolean }>([
    { retryable: false, run: queuedRun },
    { retryable: false, run: startedRun },
    { retryable: false, run: completedRun },
    { retryable: true, run: failedRun },
    { retryable: false, run: cancelledRun },
  ])('is $retryable of a $run.status Run', ({ retryable, run }) => {
    assert.strictEqual(RunPolicy.isRetryable(run), retryable)
  })
})
