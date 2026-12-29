import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { assertSchemaEquals, isUuidV7 } from '@app-template/packages/testing'

import { MessageAdmission } from '#chat/domain/message/message-admission'
import { UserMessage } from '#chat/domain/message/message.model'
import { QueuedRun, RunActiveError } from '#chat/domain/run/run.model'
import {
  chat,
  firstMessage,
  queuedRun,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('MessageAdmission.buildUserMessage', () => {
  it.effect("answers the user's message with its queued Run in a chat with no Run in work", () =>
    Effect.gen(function* () {
      const admitted = yield* MessageAdmission.buildUserMessage(chat, firstMessage.text)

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

  it.effect('answers no message in a chat with an active Run, refused with RunActiveError', () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        MessageAdmission.buildUserMessage(withNewest(startedRun), firstMessage.text),
      )

      assertSchemaEquals(RunActiveError, error, new RunActiveError({ id: startedRun.id }))
    }),
  )
})
