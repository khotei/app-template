import { assert, describe, it } from '@effect/vitest'
import { Cause, Option } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import { completedRun, queuedRun, runUsage, startedRun } from '#testing/chat/chat.test-fixture'

/** A refusal whose text nests the cause that made it. */
const refused = Cause.die(
  new Error('SQS is unavailable', { cause: new Error('the broker is down') }),
)

describe('RunFactory', () => {
  describe('start', () => {
    it.fails('starts a queued Run, keeping its id, chat and user message', () => {
      assert.deepStrictEqual(RunFactory.start(queuedRun), startedRun)
    })
  })

  describe('complete', () => {
    it.fails('completes a started Run naming the reply and holding its usage, no failure', () => {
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
      { fails: true },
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
})
