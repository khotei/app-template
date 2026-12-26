import { assert, describe, it } from '@effect/vitest'
import { Effect } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageAdmission } from '#chat/domain/message/message-admission'
import { RunActiveError } from '#chat/domain/run/run.model'
import {
  chat,
  firstMessage,
  startedRun,
  userMessageParts,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('MessageAdmission.createUserMessage', () => {
  it.effect("answers the user's message with its queued Run in a chat with no Run in work", () =>
    Effect.gen(function* () {
      const admitted = yield* MessageAdmission.createUserMessage(chat, userMessageParts)

      assert.deepStrictEqual(admitted, firstMessage)
    }),
  )

  it.effect('answers no message in a chat with an active Run, refused with RunActiveError', () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        MessageAdmission.createUserMessage(withNewest(startedRun), userMessageParts),
      )

      assertSchemaEquals(RunActiveError, error, new RunActiveError({ id: startedRun.id }))
    }),
  )
})
