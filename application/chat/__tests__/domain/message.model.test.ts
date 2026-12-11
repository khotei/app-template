import { assert, describe, it } from '@effect/vitest'
import { Schema } from 'effect'

import { Message, MessageNotFoundError } from '#chat/domain/message.model'
import { MessageId } from '#chat/domain/message.util'

const isText = Schema.is(Message.fields.text)

describe('Message', () => {
  it.each([{ text: '' }, { text: '  \n\t ' }])('rejects the blank text $text', ({ text }) => {
    assert.isFalse(isText(text))
  })

  it('accepts a text', () => {
    assert.isTrue(isText('Hello'))
  })

  it('rejects a text holding U+0000, which Postgres refuses', () => {
    assert.isFalse(isText('a\u0000b'))
  })
})

describe('MessageNotFoundError', () => {
  it('names the message in its message', () => {
    const id = MessageId.make('0192d4e0-7b3a-7c00-8000-000000000003')

    assert.strictEqual(new MessageNotFoundError({ id }).message, `no message ${id} in the chat`)
  })
})
