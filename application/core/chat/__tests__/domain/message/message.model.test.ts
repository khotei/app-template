import { assert, describe, it } from '@effect/vitest'
import { Arbitrary, Effect, Option, Schema } from 'effect'

import { RowCodec } from '@app-template/packages/schema'
import { encodeRow } from '@app-template/packages/testing'

import { Message, MessageNotFoundError } from '#chat/domain/message/message.model'
import { MessageId } from '#chat/domain/message/message.util'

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

  it.effect.prop(
    'decodes the row a read finds back into the message',
    { value: Arbitrary.schema(Message) },
    ({ value }) =>
      Effect.gen(function* () {
        const decoded = yield* encodeRow(Message)(value)().pipe(
          Effect.flatMap((row) => RowCodec.decodeOne(Message)(row)),
        )

        assert.deepStrictEqual(decoded, Option.some(value))
      }),
  )
})

describe('MessageNotFoundError', () => {
  it('names the message in its message', () => {
    const id = MessageId.make('0192d4e0-7b3a-7c00-8000-000000000003')

    assert.strictEqual(new MessageNotFoundError({ id }).message, `no message ${id} in the chat`)
  })
})
