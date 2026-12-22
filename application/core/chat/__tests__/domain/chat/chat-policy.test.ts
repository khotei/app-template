import { assert, describe, it } from '@effect/vitest'
import { Option, Result } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import { RunActiveError } from '#chat/domain/run/run.model'
import {
  chat,
  completedRun,
  failedRun,
  queuedRun,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('ChatPolicy', () => {
  describe('ensureNoActiveRun', () => {
    it.fails('takes a chat no ask has reached', () => {
      assert.deepStrictEqual(ChatPolicy.ensureNoActiveRun(Option.none()), Result.void)
    })

    it.each([{ newest: completedRun }, { newest: failedRun }])(
      'takes a chat whose newest Run is $newest.status',
      { fails: true },
      ({ newest }) => {
        assert.deepStrictEqual(ChatPolicy.ensureNoActiveRun(Option.some(newest)), Result.void)
      },
    )

    it.each([{ newest: queuedRun }, { newest: startedRun }])(
      'refuses a chat whose newest Run is $newest.status with RunActiveError, naming that Run',
      { fails: true },
      ({ newest }) => {
        const refused = ChatPolicy.ensureNoActiveRun(Option.some(newest))

        assertSchemaEquals(
          RunActiveError,
          Result.merge(refused),
          new RunActiveError({ id: newest.id }),
        )
      },
    )
  })

  describe('isNew', () => {
    it.fails('reads a chat no ask has reached as new', () => {
      assert.isTrue(ChatPolicy.isNew(chat))
    })

    it.fails('reads a chat with a Run as not new', () => {
      assert.isFalse(ChatPolicy.isNew(withNewest(queuedRun)))
    })
  })
})
