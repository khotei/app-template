import { assert, describe, it } from '@effect/vitest'
import { Cause, Option } from 'effect'

import { RunFactory } from '#chat/domain/run/run-factory'
import {
  completedRun,
  failedRun,
  firstMessage,
  queuedRun,
  queuedRunGenerated,
  retriedRun,
  retriedRunGenerated,
  runUsage,
  startedRun,
} from '#testing/chat/chat.test-fixture'

/** A refusal whose text nests the cause that made it. */
const refused = Cause.die(
  new Error('SQS is unavailable', { cause: new Error('the broker is down') }),
)

describe('RunFactory.createFirstRun', () => {
  it("makes a queued Run of the user's message, in its chat, for its owner", () => {
    assert.deepStrictEqual(RunFactory.createFirstRun(firstMessage, queuedRunGenerated), queuedRun)
  })
})

describe('RunFactory.createRetryRun', () => {
  it('makes a new queued Run of the user message the failed Run left with no reply', () => {
    assert.deepStrictEqual(RunFactory.createRetryRun(failedRun, retriedRunGenerated), retriedRun)
  })
})

describe('RunFactory.moveToStarted', () => {
  it('starts a queued Run, keeping its id, chat and user message', () => {
    assert.deepStrictEqual(RunFactory.moveToStarted(queuedRun), startedRun)
  })
})

describe('RunFactory.moveToCompleted', () => {
  it('completes a started Run naming the reply and holding its usage, no failure', () => {
    assert.deepStrictEqual(
      RunFactory.moveToCompleted(startedRun, {
        assistantMessageId: completedRun.assistantMessageId,
        usage: runUsage,
      }),
      completedRun,
    )
  })
})

describe('RunFactory.moveToFailed', () => {
  it.each([{ active: queuedRun }, { active: startedRun }])(
    'fails a $active.status Run with the full text of the cause, its nested causes included',
    ({ active }) => {
      const failed = RunFactory.moveToFailed(active, refused)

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
