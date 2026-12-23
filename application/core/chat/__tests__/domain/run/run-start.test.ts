import { assert, describe, it } from '@effect/vitest'
import { Option, Result, Struct } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { RunStart, RunStartOutcome } from '#chat/domain/run/run-start'
import { RunNotFoundError, RunStartedError } from '#chat/domain/run/run.model'
import { completedRun, queuedRun, startedRun } from '#testing/chat/chat.test-fixture'

describe('RunStart', () => {
  describe('decide', () => {
    it('starts a queued Run', () => {
      assert.deepStrictEqual(
        RunStart.decide(queuedRun),
        Result.succeed(RunStartOutcome.Started({ from: queuedRun })),
      )
    })

    it('abandons a Run found started with RunStartedError, naming it, and fails it with its text', () => {
      const abandoned = RunStartOutcome.$match(Result.getOrThrow(RunStart.decide(startedRun)), {
        Abandoned: (outcome) => outcome,
        Started: () => assert.fail('a Run found started was started again'),
      })

      assert.instanceOf(abandoned.error, RunStartedError)
      assert.deepStrictEqual(Struct.pick(abandoned.error, ['id']), { id: startedRun.id })
      assert.strictEqual(abandoned.from, startedRun)
      assert.deepInclude(abandoned.to, {
        assistantMessageId: Option.none(),
        id: startedRun.id,
        status: 'failed',
        usage: Option.none(),
      })
      assert.match(
        abandoned.to.failure.cause,
        new RegExp(
          `^RunStartedError: Run ${startedRun.id} was started by a worker that stopped before it ended(\\n|$)`,
        ),
      )
    })

    it('refuses a Run no longer active with RunNotFoundError, naming its user message', () => {
      const refused = RunStart.decide(completedRun)

      assertSchemaEquals(
        RunNotFoundError,
        Result.merge(refused),
        new RunNotFoundError({ where: { userMessageId: completedRun.userMessageId } }),
      )
    })
  })
})
