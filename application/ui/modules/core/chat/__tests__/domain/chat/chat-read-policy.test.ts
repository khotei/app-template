import { assert, describe, it } from '@effect/vitest'
import { DateTime, Option } from 'effect'

import type { RunStatus } from '@app-template/domain/chat'

import { ChatReadPolicy } from '#chat/domain/chat/chat-read-policy'
import { titledChat, titledChatAt, untitledChat } from '#chat/testing'

const { createdAt } = titledChat

describe('ChatReadPolicy.isChangeAwaited', () => {
  it.each<{ readonly expected: boolean; readonly status: RunStatus }>([
    { expected: true, status: 'queued' },
    { expected: true, status: 'started' },
    { expected: false, status: 'cancelled' },
    { expected: false, status: 'completed' },
    { expected: false, status: 'failed' },
  ])('$expected of a titled chat whose newest Run is $status', ({ expected, status }) => {
    assert.strictEqual(ChatReadPolicy.isChangeAwaited(titledChatAt(status), createdAt), expected)
  })

  it('false of a titled chat stored with no message', () => {
    assert.isFalse(ChatReadPolicy.isChangeAwaited({ ...titledChat, run: Option.none() }, createdAt))
  })

  it.each([
    { age: { minutes: 0 }, expected: true, name: 'as it was created' },
    { age: { days: 1 }, expected: false, name: 'a day later' },
  ])('$expected of a replied chat with no title read $name', ({ age, expected }) => {
    const now = DateTime.add(createdAt, age)

    assert.strictEqual(ChatReadPolicy.isChangeAwaited(untitledChat, now), expected)
  })
})
