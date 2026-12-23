import { assert, describe, it } from '@effect/vitest'
import { Cause, Option, Struct } from 'effect'

import { RunFactory, RunStartOutcome } from '#chat/domain/run/run-factory'
import { RunStartedError } from '#chat/domain/run/run.model'
import { completedRun, queuedRun, runUsage, startedRun } from '#testing/chat/chat.test-fixture'

/** A refusal whose text nests the cause that made it. */
const refused = Cause.die(
  new Error('SQS is unavailable', { cause: new Error('the broker is down') }),
)

describe('RunFactory', () => {
  describe('start', () => {
    it('starts a queued Run, keeping its id, chat and user message', () => {
      assert.deepStrictEqual(RunFactory.start(queuedRun), startedRun)
    })
  })

  describe('complete', () => {
    it('completes a started Run naming the reply and holding its usage, no failure', () => {
      assert.deepStrictEqual(
        RunFactory.complete(startedRun, {
          assistantMessageId: completedRun.assistantMessageId,
          usage: runUsage,
        }),
        completedRun,
      )
    })
  })

  describe('fail', () => {
    it.each([{ active: queuedRun }, { active: startedRun }])(
      'fails a $active.status Run with the full text of the cause, its nested causes included',
      ({ active }) => {
        const failed = RunFactory.fail(active, refused)

        assert.deepInclude(failed, {
          assistantMessageId: Option.none(),
          id: active.id,
          status: 'failed',
          usage: Option.none(),
        })
        assert.strictEqual(failed.failure.cause, Cause.pretty(refused))
        assert.include(failed.failure.cause, 'Error: the broker is down')
      },
    )
  })

  describe('buildStartOutcome', () => {
    it('starts a queued Run, with its started variant to write', () => {
      assert.deepStrictEqual(
        RunFactory.buildStartOutcome(queuedRun),
        RunStartOutcome.Started({ from: queuedRun, to: startedRun }),
      )
    })

    it('abandons a Run found started with RunStartedError, naming it, and fails it with its text', () => {
      const abandoned = RunStartOutcome.$match(RunFactory.buildStartOutcome(startedRun), {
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
  })
})
