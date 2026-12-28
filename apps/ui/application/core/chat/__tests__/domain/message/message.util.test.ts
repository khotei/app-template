import { assert, describe, it } from '@effect/vitest'
import { Effect, Schema } from 'effect'

import { ApiClient } from '@app-template/ui-kernel/api-client'
import { answerDown, scriptApi } from '@app-template/ui-kernel/api-client/testing'

import { MessageLength, MessageText } from '#chat/domain/message/message.util'

/** Two UTF-16 units each, so a count of units would refuse it at half the bound. */
const longest = '😀'.repeat(20_000)

describe('MessageText', () => {
  it.effect.each([
    { isTaken: true, name: 'takes 20,000 code points', text: longest },
    { isTaken: false, name: 'refuses 20,001', text: `${longest}a` },
    { isTaken: false, name: 'refuses a blank text', text: ' \n\t ' },
    { isTaken: false, name: 'refuses a NUL, which the api cannot store', text: 'a\0b' },
  ])(
    "$name, as the api's contract does",
    ({ isTaken, text }) => {
      const api = scriptApi({ 'POST /chats': [answerDown] })
      return Effect.gen(function* () {
        const { chats } = yield* ApiClient

        const isTakenHere = Schema.is(MessageText)(text)
        // A text the contract refuses never leaves the client.
        yield* Effect.exit(chats.create({ payload: { message: { text } } }))

        const calls = yield* api.calls
        assert.deepStrictEqual(
          { contract: calls.length === 1, here: isTakenHere },
          { contract: isTaken, here: isTaken },
        )
      }).pipe(Effect.provide(api.layer))
    },
    { fails: true },
  )
})

describe('MessageLength.isOver', () => {
  it.fails.each([
    { isOver: false, length: '20,000', text: longest },
    { isOver: true, length: '20,001', text: `${longest}a` },
  ])('is $isOver of $length code points', ({ isOver, text }) => {
    assert.strictEqual(MessageLength.isOver(text), isOver)
  })
})
