import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { epoch } from '@app-template/packages/testing'

import { UserMessage } from '#chat/domain/message/message.model'
import { RunReading } from '#chat/domain/run/run-reading'
import { FailedRun } from '#chat/domain/run/run.model'
import {
  failedRun,
  firstMessage,
  overdueAt,
  queuedRun,
  sureMessage,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('RunReading.buildRun', () => {
  it('answers an overdue Run failed, and before that the Run itself', () => {
    const overdue = RunReading.buildRun(queuedRun, overdueAt)
    const early = RunReading.buildRun(queuedRun, epoch)

    assert.instanceOf(overdue, FailedRun)
    assert.deepStrictEqual(overdue, new FailedRun({ ...failedRun, failure: overdue.failure }))
    assert.strictEqual(early, queuedRun)
  })
})

describe('RunReading.buildChat', () => {
  it.effect('answers a chat with its overdue Run failed, and before that the chat itself', () =>
    Effect.gen(function* () {
      const stored = withNewest(queuedRun)

      const overdue = yield* RunReading.buildChat(stored, overdueAt)
      const early = yield* RunReading.buildChat(stored, epoch)

      const run = Option.getOrThrow(overdue.run)
      assert.instanceOf(run, FailedRun)
      assert.deepStrictEqual(overdue, withNewest(run))
      assert.strictEqual(early, stored)
    }),
  )
})

describe('RunReading.buildMessage', () => {
  it.effect(
    "answers a user's message with its overdue Run failed, and before that the message itself",
    () =>
      Effect.gen(function* () {
        const overdue = yield* RunReading.buildMessage(firstMessage, overdueAt)
        const early = yield* RunReading.buildMessage(firstMessage, epoch)

        const { run } = overdue
        assert.instanceOf(run, FailedRun)
        assert.deepStrictEqual(overdue, new UserMessage({ ...firstMessage, run }))
        assert.strictEqual(early, firstMessage)
      }),
  )

  it.effect("answers an assistant's message itself", () =>
    Effect.gen(function* () {
      const read = yield* RunReading.buildMessage(sureMessage, overdueAt)

      assert.strictEqual(read, sureMessage)
    }),
  )
})
