import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageAdmission } from '#chat/domain/message/message-admission'
import { UserMessage } from '#chat/domain/message/message.model'
import { RunActiveError } from '#chat/domain/run/run.model'
import {
  chat,
  firstMessage,
  queuedRunGenerated,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

/** Past the Run's own time, so a message that took that one differs. */
const createdAt = DateTime.makeUnsafe(1000)

/** What `firstMessage`, said at `createdAt`, is made of. */
const userMessageParts = {
  generated: { message: { createdAt, id: firstMessage.id }, run: queuedRunGenerated },
  text: firstMessage.text,
}

describe('MessageAdmission.buildUserMessage', () => {
  it.effect("answers the user's message with its queued Run in a chat with no Run in work", () =>
    Effect.gen(function* () {
      const admitted = yield* MessageAdmission.buildUserMessage(chat, userMessageParts)

      assert.deepStrictEqual(admitted, new UserMessage({ ...firstMessage, createdAt }))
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
