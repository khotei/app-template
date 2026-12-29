import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect } from 'effect'

import { assertSchemaEquals, epoch, isUuidV7 } from '@app-template/packages/testing'

import { MessageAdmission } from '#chat/domain/message/message-admission'
import { UserMessage } from '#chat/domain/message/message.model'
import { CancelledRun, QueuedRun, RunActiveError } from '#chat/domain/run/run.model'
import {
  cancelledRun,
  chat,
  firstMessage,
  overdueAt,
  queuedRun,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('MessageAdmission.buildUserMessage', () => {
  it.effect("answers the user's message with its queued Run in a chat with no Run in work", () =>
    Effect.gen(function* () {
      const admitted = yield* MessageAdmission.buildUserMessage(chat, {
        now: epoch,
        text: firstMessage.text,
      })

      const { id, run } = admitted
      assert.isTrue(isUuidV7(id) && isUuidV7(run.id))
      assert.deepStrictEqual(
        admitted,
        new UserMessage({
          ...firstMessage,
          id,
          run: new QueuedRun({ ...queuedRun, id: run.id, userMessageId: id }),
        }),
      )
    }),
  )

  it.effect("answers the user's message with a new queued Run in a chat whose Run is overdue", () =>
    Effect.gen(function* () {
      const { run } = yield* MessageAdmission.buildUserMessage(withNewest(startedRun), {
        now: overdueAt,
        text: firstMessage.text,
      })

      assert.instanceOf(run, QueuedRun)
      assert.notStrictEqual(run.id, startedRun.id)
      assert.deepStrictEqual(run.createdAt, overdueAt)
    }),
  )

  it.effect('dates the message and its Run after a newest Run of the chat dated ahead of now', () =>
    Effect.gen(function* () {
      const ahead = new CancelledRun({ ...cancelledRun, createdAt: DateTime.makeUnsafe(500) })

      const { createdAt, run } = yield* MessageAdmission.buildUserMessage(withNewest(ahead), {
        now: epoch,
        text: firstMessage.text,
      })

      const next = DateTime.makeUnsafe(501)
      assert.deepStrictEqual(
        { message: createdAt, run: run.createdAt },
        { message: next, run: next },
      )
    }),
  )

  it.effect('answers no message in a chat with an active Run, refused with RunActiveError', () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        MessageAdmission.buildUserMessage(withNewest(startedRun), {
          now: epoch,
          text: firstMessage.text,
        }),
      )

      assertSchemaEquals(RunActiveError, error, new RunActiveError({ id: startedRun.id }))
    }),
  )
})
