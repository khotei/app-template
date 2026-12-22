import { assert, describe, it } from '@effect/vitest'
import { Arbitrary, Effect, Option, Schema } from 'effect'

import { messageAuthors } from '@app-template/kernel/data'
import { SchemaCodec, SchemaRowCodec } from '@app-template/packages/schema'
import { encodeRow, issuePathsOf } from '@app-template/packages/testing'

import { Message, UserMessage } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'
import { assistantMessageAt, failedRun, firstMessage } from '#testing/chat/chat.test-fixture'

const isText = Schema.is(UserMessage.fields.text)

/** The row of `message` as a read finds it, its columns overwritten by `columns`. */
const rowOf = (message: Message, columns: object = {}) =>
  encodeRow(Message)(message)().pipe(
    Effect.map((row) => Option.map(row, (found) => ({ ...found, ...columns }))),
  )

/** The defect a decode dies with, read off as it is. */
const defectOf = <A>(decoded: Effect.Effect<A>) =>
  decoded.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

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
  )

  it.effect.each([
    {
      columns: Effect.succeed({ run: null }),
      message: firstMessage,
      name: "a user's row with no Run",
      path: ['value', 'run'],
    },
    {
      columns: Effect.map(SchemaCodec.encode(Run)(failedRun), (run) => ({
        run,
      })),
      message: assistantMessageAt(2, 'Sure.'),
      name: "an assistant's row with a failed Run",
      path: ['value', 'run', 'assistantMessageId'],
    },
  ])('refuses $name, naming the column refused', ({ columns, message, path }) =>
    Effect.gen(function* () {
      const row = yield* rowOf(message, yield* columns)

      const defect = yield* defectOf(SchemaRowCodec.decodeUnknownOne(Message)(row))

      assert.isTrue(Schema.isSchemaError(defect))
      assert.deepStrictEqual(issuePathsOf(defect), [path])
    }),
  )
})

describe('Message.discriminants', () => {
  it('names the authors the messages table holds', () => {
    assert.deepStrictEqual(Message.discriminants, messageAuthors)
  })
})
