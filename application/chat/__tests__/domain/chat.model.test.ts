import { assert, describe, it } from '@effect/vitest'
import { Schema } from 'effect'

import { RowCodec } from '@app-template/packages/schema'

import { Chat, ChatNotFoundError, ChatTitle } from '#chat/domain/chat.model'
import type { Run } from '#chat/domain/run.model'
import { chat, owner } from '#testing/chat/chat.test-fixture'

describe('Chat', () => {
  it('holds a value for each of its fields', () => {
    assert.sameMembers(Object.keys(chat), Object.keys(Chat.fields))
  })

  it('refuses at compile time a title of no ChatTitle and an owner on an update', () => {
    const update = RowCodec.makeUpdate(Chat)
    // @ts-expect-error a title is an Option of a ChatTitle
    void update({ id: chat.id, title: 'Trip' })
    // @ts-expect-error userId is written once, by the insert
    void update({ id: chat.id, userId: owner })
  })

  it("refuses at compile time a Run's row as a chat's", () => {
    // @ts-expect-error a Run's row is no chat's
    const chatRow = (row: typeof Run.insert.Encoded): typeof Chat.insert.Encoded => row
    void chatRow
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
