import { assert, describe, it } from '@effect/vitest'
import { Arbitrary, Effect, Option, Schema } from 'effect'

import { messageAuthors } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'
import { encodeRow } from '@app-template/packages/testing'

import { Message, UserMessage } from '#chat/domain/message/message.model'

const isText = Schema.is(UserMessage.fields.text)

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
    'decodes the row a read finds back into the message of its author',
    { value: Arbitrary.schema(Message) },
    ({ value }) =>
      Effect.gen(function* () {
        const decoded = yield* encodeRow(Message)(value)().pipe(
          Effect.flatMap((row) => SchemaRowCodec.decodeUnknownOne(Message)(row)),
        )

        assert.deepStrictEqual(decoded, Option.some(value))
      }),
    { fails: true },
  )
})

describe('Message.discriminants', () => {
  it('names the authors the messages table holds', () => {
    assert.deepStrictEqual(Message.discriminants, messageAuthors)
  })
})
