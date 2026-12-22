import { assert, describe, it } from '@effect/vitest'
import { Effect, Option, Schema } from 'effect'

import { SchemaCodec } from '@app-template/packages/schema'
import { encodeRow, issuePathsOf } from '@app-template/packages/testing'

import { Message, UserMessage } from '#chat/domain/message/message.model'
import { Run } from '#chat/domain/run/run.model'
import { MessageRowMapper } from '#chat/infra/data/message-row.mapper'
import { assistantMessageAt, failedRun, firstMessage } from '#testing/chat/chat.test-fixture'

/** `firstMessage` once its Run failed. */
const failedAsk = new UserMessage({ ...firstMessage, run: failedRun })

/** The row of `message` as a read finds it, its columns overwritten by `columns`. */
const rowOf = (message: Message, columns: object = {}) =>
  encodeRow(Message)(message)().pipe(
    Effect.map((row) => Option.map(row, (found) => ({ ...found, ...columns }))),
  )

/** The defect a decode dies with, read off as it is. */
const defectOf = <A>(decoded: Effect.Effect<A>) =>
  decoded.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

describe('MessageRowMapper', () => {
  describe('toMessage', () => {
    it.effect.each([
      { message: failedAsk, name: "a user's row with its failed Run" },
      {
        message: assistantMessageAt(2, 'Sure.'),
        name: "an assistant's row with its completed Run",
      },
    ])('decodes $name into the message of its author', ({ message }) =>
      Effect.gen(function* () {
        const row = yield* rowOf(message)

        const decoded = yield* MessageRowMapper.toMessage(row)

        assert.deepStrictEqual(decoded, Option.some(message))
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
        columns: Effect.map(SchemaCodec.encode(Run)(failedRun), (run) => ({ run })),
        message: assistantMessageAt(2, 'Sure.'),
        name: "an assistant's row with a failed Run",
        path: ['value', 'run', 'assistantMessageId'],
      },
    ])('dies on $name, naming the column refused', ({ columns, message, path }) =>
      Effect.gen(function* () {
        const row = yield* rowOf(message, yield* columns)

        const defect = yield* defectOf(MessageRowMapper.toMessage(row))

        assert.isTrue(Schema.isSchemaError(defect))
        assert.deepStrictEqual(issuePathsOf(defect), [path])
      }),
    )
  })

  describe('toMessages', () => {
    it.effect("decodes each row into the message of its author, in the rows' order", () =>
      Effect.gen(function* () {
        const messages = [assistantMessageAt(2, 'Sure.'), failedAsk]
        const rows = yield* SchemaCodec.encode(Schema.Array(Message))(messages)

        const decoded = yield* MessageRowMapper.toMessages(rows)

        assert.deepStrictEqual(decoded, messages)
      }),
    )
  })
})
