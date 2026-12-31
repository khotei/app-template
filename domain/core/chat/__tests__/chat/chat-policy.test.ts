import { assert, describe, it } from '@effect/vitest'
import { DateTime, Effect, Option } from 'effect'

import { assertSchemaEquals } from '@app-template/packages/testing'

import { ChatPolicy } from '#chat/chat/chat-policy'
import { Chat } from '#chat/chat/chat.model'
import { RunActiveError } from '#chat/run/run.model'
import {
  cancelledRun,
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
    { chat, name: 'a chat stored with no message' },
    { chat: withNewest(completedRun), name: 'a chat whose newest Run is completed' },
    { chat: withNewest(failedRun), name: 'a chat whose newest Run is failed' },
    { chat: withNewest(cancelledRun), name: 'a chat whose newest Run is cancelled' },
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

describe('ChatPolicy.isUntitled', () => {
  it('reads a chat with no title as untitled', () => {
    assert.isTrue(ChatPolicy.isUntitled(chat))
  })

  it('reads a chat with a title as not untitled', () => {
    assert.isFalse(ChatPolicy.isUntitled(new Chat({ ...chat, title: Option.some(lisbonWeekend) })))
  })
})

describe('ChatPolicy.isTitleAwaited', () => {
  it.each([
    { age: { millis: 299_999 }, expected: true, name: 'just under 5 minutes' },
    { age: { minutes: 5 }, expected: false, name: '5 minutes' },
  ])('$expected of an untitled chat $name after its creation', ({ age, expected }) => {
    const now = DateTime.add(chat.createdAt, age)

    assert.strictEqual(ChatPolicy.isTitleAwaited(chat, now), expected)
  })

  it('false of a chat just created with a title', () => {
    const titled = new Chat({ ...chat, title: Option.some(lisbonWeekend) })

    assert.isFalse(ChatPolicy.isTitleAwaited(titled, chat.createdAt))
  })
})
