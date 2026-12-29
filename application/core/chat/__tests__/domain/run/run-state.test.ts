import { assert, describe, it } from '@effect/vitest'
import { DateTime, Option } from 'effect'

import { RunState } from '#chat/domain/run/run-state'
import { FailedRun, type Run } from '#chat/domain/run/run.model'
import {
  cancelledRun,
  completedRun,
  failedRun,
  queuedRun,
  startedRun,
} from '#testing/chat/chat.test-fixture'

/** 16 minutes after `epoch`, when each Run of the cases was written, and the first time past them. */
const limit = DateTime.makeUnsafe(960_000)
const pastLimit = DateTime.makeUnsafe(960_001)

describe('RunState.failIfOverdue', () => {
  it.each<{ readonly run: Run }>([{ run: queuedRun }, { run: startedRun }])(
    'answers none for a $run.status Run 16 minutes after its last write',
    ({ run }) => {
      const failed = RunState.failIfOverdue(run, limit)

      assert.isTrue(Option.isNone(failed))
    },
  )

  it.each<{ readonly run: Run }>([{ run: queuedRun }, { run: startedRun }])(
    'answers a $run.status Run failed past them, with the text of RunOverdueError naming it',
    ({ run }) => {
      const failed = Option.getOrThrow(RunState.failIfOverdue(run, pastLimit))

      const { failure } = failed
      assert.match(failure.cause, new RegExp(`^RunOverdueError: .*${run.id}`))
      assert.deepStrictEqual(failed, new FailedRun({ ...failedRun, failure }))
    },
  )

  it.each<{ readonly run: Run }>([
    { run: completedRun },
    { run: failedRun },
    { run: cancelledRun },
  ])('answers none for a $run.status Run of any age', ({ run }) => {
    const failed = RunState.failIfOverdue(run, pastLimit)

    assert.isTrue(Option.isNone(failed))
  })
})
