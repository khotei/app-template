import { assert, describe, it } from '@effect/vitest'
import { Effect, Struct } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageAdmission } from '#chat/domain/message/message-admission'
import type { UserMessageParts } from '#chat/domain/message/message-factory'
import { RunActiveError } from '#chat/domain/run/run.model'
import {
  chat,
  firstMessage,
  queuedRunGenerated,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

/** What `firstMessage` is made of, its ids and times those of it and its Run. */
const userMessageParts = {
  generated: { message: Struct.pick(firstMessage, ['createdAt', 'id']), run: queuedRunGenerated },
  text: firstMessage.text,
} satisfies UserMessageParts

describe('MessageAdmission.buildUserMessage', () => {
  it.effect("answers the user's message with its queued Run in a chat with no Run in work", () =>
    Effect.gen(function* () {
      const admitted = yield* MessageAdmission.buildUserMessage(chat, userMessageParts)

      assert.deepStrictEqual(admitted, firstMessage)
    }),
  )

  it.effect('answers no message in a chat with an active Run, refused with RunActiveError', () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(
        MessageAdmission.buildUserMessage(withNewest(startedRun), userMessageParts),
      )

      assertSchemaEquals(RunActiveError, error, new RunActiveError({ id: startedRun.id }))
    }),
  )
})
