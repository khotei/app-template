import { assert, describe, it } from '@effect/vitest'
import { Schema } from 'effect'

import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat.model'
import { chat } from '#testing/chat/chat.test-fixture'

describe('Chat', () => {
  it('holds a value for each of its fields', () => {
    assert.sameMembers(Object.keys(chat), Object.keys(Chat.fields))
  })
})

describe('ChatTitle', () => {
  it.each([{ title: 'Trip' }, { title: 'a'.repeat(120) }])('accepts $title', ({ title }) => {
    assert.isTrue(Schema.is(ChatTitle)(title))
  })

  it.each([
    { title: '' },
    { title: '  ' },
    { title: ' Trip' },
    { title: 'a'.repeat(121) },
    { title: 'a\u0000b' },
  ])('rejects $title', ({ title }) => {
    assert.isFalse(Schema.is(ChatTitle)(title))
  })
})

describe('ChatNotFoundError', () => {
  it('names the chat in its message', () => {
    assert.strictEqual(
      new ChatNotFoundError({ id: chat.id }).message,
      `no chat ${chat.id} of the user`,
    )
  })
})
