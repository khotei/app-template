import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Option } from 'effect'
import { TestClock } from 'effect/testing'

import { epoch } from '@app-template/packages/testing'

import { Chat } from '#chat/domain/chat/chat.model'
import { UserMessage } from '#chat/domain/message/message.model'
import { RunReading } from '#chat/domain/run/run-reading'
import { FailedRun } from '#chat/domain/run/run.model'
import {
  chat,
  failedRun,
  firstMessage,
  overdueAt,
  queuedRun,
  sureMessage,
} from '#testing/chat/chat.test-fixture'

/** A chat cut once, its Run queued: every field a rebuild could lose holds a value. */
const cutChat = new Chat({
  ...chat,
  context: Option.some({ compacted: 'A summary.', headMessageId: firstMessage.id }),
  run: Option.some(queuedRun),
})

describe('RunReading.buildRun', () => {
  it('answers an overdue Run failed', () => {
    const read = RunReading.buildRun(queuedRun, overdueAt)

    assert.instanceOf(read, FailedRun)
    assert.deepStrictEqual(read, new FailedRun({ ...failedRun, failure: read.failure }))
  })

  it('answers a Run not overdue itself', () => {
    const read = RunReading.buildRun(queuedRun, epoch)

    assert.strictEqual(read, queuedRun)
  })
})

describe('RunReading.buildChat', () => {
  it.effect('answers a chat with its overdue Run failed, all else kept', () =>
    Effect.gen(function* () {
      // Past the chat's times, so a rebuild that took new ones differs.
      yield* TestClock.setTime(DateTime.toEpochMillis(overdueAt))

      const read = yield* RunReading.buildChat(cutChat, overdueAt)

      const run = Option.getOrThrow(read.run)
      assert.instanceOf(run, FailedRun)
      assert.deepStrictEqual(read, new Chat({ ...cutChat, run: Option.some(run) }))
    }),
  )

  it.effect('answers a chat whose Run is not overdue itself', () =>
    Effect.gen(function* () {
      const read = yield* RunReading.buildChat(cutChat, epoch)

      assert.strictEqual(read, cutChat)
    }),
  )
})

describe('RunReading.buildMessage', () => {
  it.effect("answers a user's message with its overdue Run failed, all else kept", () =>
    Effect.gen(function* () {
      // Past the message's time, so a rebuild that took a new one differs.
      yield* TestClock.setTime(DateTime.toEpochMillis(overdueAt))

      const read = yield* RunReading.buildMessage(firstMessage, overdueAt)

      const { run } = read
      assert.instanceOf(run, FailedRun)
      assert.deepStrictEqual(read, new UserMessage({ ...firstMessage, run }))
    }),
  )

  it.effect("answers a user's message whose Run is not overdue itself", () =>
    Effect.gen(function* () {
      const read = yield* RunReading.buildMessage(firstMessage, epoch)

      assert.strictEqual(read, firstMessage)
    }),
  )

  it.effect("answers an assistant's message itself", () =>
    Effect.gen(function* () {
      const read = yield* RunReading.buildMessage(sureMessage, overdueAt)

      assert.strictEqual(read, sureMessage)
    }),
  )
})
