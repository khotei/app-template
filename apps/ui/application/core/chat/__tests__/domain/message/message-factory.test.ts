import { assert, describe, it } from '@effect/vitest'

import { MessageFactory } from '#chat/domain/message/message-factory'
import { apiFirstMessageAt, apiSureMessage } from '#testing/chat/chat-api.test-fixture'
import { firstMessageAt, sureMessage } from '#testing/chat/chat.test-fixture'

describe('MessageFactory.buildUserMessage', () => {
  it("makes the user's message at the status of the Run, of its own fields alone", () => {
    const { run, ...asked } = apiFirstMessageAt('completed')

    const message = MessageFactory.buildUserMessage(run, asked)

    assert.deepStrictEqual(message, firstMessageAt('completed'))
  })

  it('gives a message handed whole the status of another Run, its id and text kept', () => {
    const message = MessageFactory.buildUserMessage({ status: 'failed' }, firstMessageAt('started'))

    assert.deepStrictEqual(message, firstMessageAt('failed'))
  })
})

describe('MessageFactory.buildAssistantMessage', () => {
  it("makes the assistant's message, of its own fields alone", () => {
    const message = MessageFactory.buildAssistantMessage(apiSureMessage)

    assert.deepStrictEqual(message, sureMessage)
  })
})
