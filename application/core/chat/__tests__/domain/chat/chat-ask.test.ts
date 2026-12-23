import { assert, describe, it } from '@effect/vitest'
import { Option, Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatAsk } from '#chat/domain/chat/chat-ask'
import { RunActiveError } from '#chat/domain/run/run.model'
import {
  chat,
  chatId,
  completedRun,
  failedRun,
  owner,
  queuedRun,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('ChatAsk', () => {
  describe('ensureAllowed', () => {
    it('allows a chat no ask has reached, with no Run', () => {
      assert.deepStrictEqual(
        ChatAsk.ensureAllowed(chat),
        Result.succeed({ id: chatId, run: Option.none(), userId: owner }),
      )
    })

    it.each([{ newest: completedRun }, { newest: failedRun }])(
      'allows a chat whose newest Run is $newest.status, with that Run',
      ({ newest }) => {
        assert.deepStrictEqual(
          ChatAsk.ensureAllowed(withNewest(newest)),
          Result.succeed({ id: chatId, run: Option.some(newest), userId: owner }),
        )
      },
    )

    it.each([{ newest: queuedRun }, { newest: startedRun }])(
      'refuses a chat whose newest Run is $newest.status with RunActiveError, naming that Run',
      ({ newest }) => {
        const refused = ChatAsk.ensureAllowed(withNewest(newest))

        assertSchemaEquals(
          RunActiveError,
          Result.merge(refused),
          new RunActiveError({ id: newest.id }),
        )
      },
    )
  })

  describe('isNew', () => {
    it('reads a chat no ask has reached as new', () => {
      assert.isTrue(ChatAsk.isNew(chat))
    })

    it('reads a chat with a Run as not new', () => {
      assert.isFalse(ChatAsk.isNew(withNewest(queuedRun)))
    })
  })

  describe('buildMessageFields', () => {
    it("makes the user's message of the chat's owner in that chat", () => {
      assert.deepStrictEqual(
        ChatAsk.buildMessageFields(
          { id: chatId, run: Option.none(), userId: owner },
          'Plan a weekend in Lisbon',
        ),
        { author: 'user', chatId, text: 'Plan a weekend in Lisbon', userId: owner },
      )
    })
  })
})
