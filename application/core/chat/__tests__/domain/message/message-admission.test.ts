import { assert, describe, it } from '@effect/vitest'
import { Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { MessageAdmission } from '#chat/domain/message/message-admission'
import { RunActiveError } from '#chat/domain/run/run.model'
import {
  askedMessage,
  chat,
  startedRun,
  userMessageParts,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('MessageAdmission.createUserMessage', () => {
  it("answers the user's message with its queued Run in a chat with no Run in work", () => {
    assert.deepStrictEqual(
      MessageAdmission.createUserMessage(chat, userMessageParts),
      Result.succeed(askedMessage),
    )
  })

  it('answers no message in a chat with an active Run, refused with RunActiveError', () => {
    const refused = MessageAdmission.createUserMessage(withNewest(startedRun), userMessageParts)

    assertSchemaEquals(
      RunActiveError,
      Result.merge(refused),
      new RunActiveError({ id: startedRun.id }),
    )
  })
})
