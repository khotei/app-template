import { assert, describe, it } from '@effect/vitest'
import { Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunPolicy } from '#chat/domain/run/run-policy'
import { type Run, RunNotFoundError } from '#chat/domain/run/run.model'
import { completedRun, failedRun, queuedRun, startedRun } from '#testing/chat/chat.test-fixture'

describe('RunPolicy', () => {
  describe('ensureActive', () => {
    it.each<{ readonly name: string; readonly newest: Run }>([
      { name: 'a queued Run', newest: queuedRun },
      { name: 'a started Run', newest: startedRun },
    ])('returns $name', ({ newest }) => {
      const active = RunPolicy.ensureActive(newest)

      assert.strictEqual(Result.getOrThrow(active), newest)
    })

    it.each<{ readonly name: string; readonly newest: Run }>([
      { name: 'a completed Run', newest: completedRun },
      { name: 'a failed Run', newest: failedRun },
    ])('refuses $name with RunNotFoundError, naming its user message', ({ newest }) => {
      const refused = RunPolicy.ensureActive(newest)

      assertSchemaEquals(
        RunNotFoundError,
        Result.merge(refused),
        new RunNotFoundError({ where: { userMessageId: newest.userMessageId } }),
      )
    })
  })
})
