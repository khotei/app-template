import { assert, describe, it } from '@effect/vitest'
import { Equal } from 'effect'

import { Run, RunNotFoundError, RunStartedError } from '#chat/domain/run.model'
import { queuedRun, runAt } from '#testing/chat/chat.test-fixture'

describe('Run', () => {
  it('compares by its fields alone', () => {
    assert.isTrue(Equal.equals(runAt('done'), runAt('done')))
    assert.sameMembers(Object.keys(queuedRun), Object.keys(Run.fields))
  })
})

describe('RunNotFoundError', () => {
  it.each([
    { where: { id: queuedRun.id }, message: `no Run ${queuedRun.id}` },
    {
      where: { userMessageId: queuedRun.userMessageId },
      message: `no active Run for message ${queuedRun.userMessageId}`,
    },
  ])('names its key in its message: $message', ({ where, message }) => {
    assert.strictEqual(new RunNotFoundError({ where }).message, message)
  })
})

describe('RunStartedError', () => {
  it('names the Run in its message', () => {
    assert.strictEqual(
      new RunStartedError({ id: queuedRun.id }).message,
      `Run ${queuedRun.id} was started by a worker that stopped before it ended`,
    )
  })
})
