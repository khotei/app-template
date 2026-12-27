import { assert, describe, it } from '@effect/vitest'
import { Effect, Option } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatPolicy } from '#chat/domain/chat/chat-policy'
import { Chat } from '#chat/domain/chat/chat.model'
import { RunActiveError } from '#chat/domain/run/run.model'
import {
  chat,
  completedRun,
  failedRun,
  lisbonWeekend,
  queuedRun,
  startedRun,
  withNewest,
} from '#testing/chat/chat.test-fixture'

describe('ChatPolicy.ensureNoActiveRun', () => {
  it.effect.each<{ readonly name: string; readonly chat: Chat }>([
    { chat, name: 'a chat no ask has reached' },
    { chat: withNewest(completedRun), name: 'a chat whose newest Run is completed' },
    { chat: withNewest(failedRun), name: 'a chat whose newest Run is failed' },
  ])('passes $name, handing nothing back', ({ chat }) =>
    Effect.gen(function* () {
      assert.isUndefined(yield* ChatPolicy.ensureNoActiveRun(chat))
    }),
  )

  it.effect.each([{ newest: queuedRun }, { newest: startedRun }])(
    'refuses a chat whose newest Run is $newest.status with RunActiveError, naming that Run',
    ({ newest }) =>
      Effect.gen(function* () {
        const error = yield* ChatPolicy.ensureNoActiveRun(withNewest(newest)).pipe(Effect.flip)

        assertSchemaEquals(RunActiveError, error, new RunActiveError({ id: newest.id }))
      }),
  )
})

describe('ChatPolicy.isNew', () => {
  it('reads a chat with no user message as new', () => {
    assert.isTrue(ChatPolicy.isNew(chat))
  })

  it('reads a chat with a Run as not new', () => {
    assert.isFalse(ChatPolicy.isNew(withNewest(queuedRun)))
  })
})

describe('ChatPolicy.isUntitled', () => {
  it('reads a chat with no title as untitled', () => {
    assert.isTrue(ChatPolicy.isUntitled(chat))
  })

  it('reads a chat with a title as not untitled', () => {
    assert.isFalse(ChatPolicy.isUntitled(new Chat({ ...chat, title: Option.some(lisbonWeekend) })))
  })
})
