import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Option, Struct } from 'effect'
import { TestClock } from 'effect/testing'

import { isUuidV7 } from '@app-template/packages/testing'

import { RunFactory } from '#chat/domain/run/run-factory'
import { FailedRun, QueuedRun } from '#chat/domain/run/run.model'
import {
  cancelledRun,
  chatId,
  completedRun,
  failedRun,
  owner,
  queuedRun,
  retriedRun,
  runUsage,
  startedRun,
} from '#testing/chat/chat.test-fixture'

/** A refusal whose text nests the cause that made it. */
const refused = Cause.die(
  new Error('SQS is unavailable', { cause: new Error('the broker is down') }),
)

describe('RunFactory.buildQueuedRun', () => {
  it.effect(
    'makes a queued Run in the chat, for its owner, a new id on it and one for its message',
    () =>
      Effect.gen(function* () {
        const run = yield* RunFactory.buildQueuedRun({ chatId, userId: owner })

        const { id, userMessageId } = run
        assert.isTrue(isUuidV7(id) && isUuidV7(userMessageId))
        assert.lengthOf(Arr.dedupe([id, userMessageId]), 2)
        assert.deepStrictEqual(run, new QueuedRun({ ...queuedRun, id, userMessageId }))
      }),
  )

  it.effect("keeps the user message's id, its own and the times it is given", () =>
    Effect.gen(function* () {
      const given = Struct.pick(retriedRun, [
        'chatId',
        'createdAt',
        'id',
        'updatedAt',
        'userId',
        'userMessageId',
      ])

      const run = yield* RunFactory.buildQueuedRun(given)

      assert.deepStrictEqual(run, retriedRun)
    }),
  )
})

describe('RunFactory.buildRetryRun', () => {
  it.effect('makes a new queued Run of the user message the failed Run left with no reply', () =>
    Effect.gen(function* () {
      // Older than the retry, so one that kept the failed Run's times differs.
      const failed = new FailedRun({
        ...failedRun,
        createdAt: DateTime.makeUnsafe(-2000),
        updatedAt: DateTime.makeUnsafe(-1000),
      })

      const retry = yield* RunFactory.buildRetryRun(failed)

      assert.isTrue(isUuidV7(retry.id) && retry.id !== failed.id)
      assert.deepStrictEqual(retry, new QueuedRun({ ...queuedRun, id: retry.id }))
    }),
  )

  it.effect.each([
    { at: 5000, createdAt: 5001, name: 'a millisecond after a failed Run made now' },
    { at: 5001, createdAt: 5001, name: 'now, after a failed Run a millisecond old' },
    {
      at: 1000,
      createdAt: 5001,
      name: 'a millisecond after a failed Run dated ahead of the clock',
    },
  ])('dates the retry $name, its last write now', ({ at, createdAt }) =>
    Effect.gen(function* () {
      yield* TestClock.setTime(at)
      const failed = new FailedRun({ ...failedRun, createdAt: DateTime.makeUnsafe(5000) })

      const retry = yield* RunFactory.buildRetryRun(failed)

      assert.deepStrictEqual(Struct.pick(retry, ['createdAt', 'updatedAt']), {
        createdAt: DateTime.makeUnsafe(createdAt),
        updatedAt: DateTime.makeUnsafe(at),
      })
    }),
  )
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

describe('RunFactory.moveToCancelled', () => {
  it.each([{ active: queuedRun }, { active: startedRun }])(
    'cancels a $active.status Run, all else kept',
    ({ active }) => {
      assert.deepStrictEqual(RunFactory.moveToCancelled(active), cancelledRun)
    },
  )
})
