import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunCompletion } from '#chat/domain/run/run-completion'
import { type Run, RunFinishedError } from '#chat/domain/run/run.model'
import {
  cancelledRun,
  completedRun,
  failedRun,
  runUsage,
  startedRun,
  sureMessage,
} from '#testing/chat/chat.test-fixture'

/** What `completedRun` keeps of its reply. */
const sure = { assistantMessageId: sureMessage.id, usage: runUsage }

describe('RunCompletion.completeRun', () => {
  it.effect('answers a started Run completed with its reply, all else kept', () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(yield* RunCompletion.completeRun(startedRun, sure), completedRun)
    }),
  )

  it.effect.each<{ readonly run: Run }>([
    { run: completedRun },
    { run: failedRun },
    { run: cancelledRun },
  ])('refuses a $run.status Run with RunFinishedError, naming it', ({ run }) =>
    Effect.gen(function* () {
      const error = yield* RunCompletion.completeRun(run, sure).pipe(Effect.flip)

      assertSchemaEquals(RunFinishedError, error, new RunFinishedError({ id: run.id }))
    }),
  )
})
