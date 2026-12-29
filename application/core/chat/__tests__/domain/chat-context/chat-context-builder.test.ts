import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { ChatContextBuilder } from '#chat/domain/chat-context/chat-context-builder'
import {
  assistantMessageAt,
  cancelledRun,
  completedRun,
  failedRun,
  queuedRun,
  startedRun,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'

describe('ChatContextBuilder.build', () => {
  const ofWhat = userMessageAt(3, 'Of what?')

  it('sends the messages of an uncut chat as they are', () => {
    assert.deepStrictEqual(ChatContextBuilder.build(Option.none(), [ofWhat]), [ofWhat])
  })

  it("opens a cut chat's messages with the summary its context holds", () => {
    const context = { compacted: 'They spoke of a photo.', headMessageId: ofWhat.id }

    assert.deepStrictEqual(ChatContextBuilder.build(Option.some(context), [ofWhat]), [
      {
        author: 'user',
        text: 'Earlier messages of this conversation are not shown to you. A summary of them:\n\nThey spoke of a photo.',
      },
      ofWhat,
    ])
  })

  it.each([
    {
      label: '[The user stopped this request before it was answered]',
      run: cancelledRun,
      status: 'cancelled',
    },
    {
      label: '[This request failed with an error and was not answered]',
      run: failedRun,
      status: 'failed',
    },
  ])(
    'follows a question whose Run is $status with a label of its own, before the next question',
    ({ label, run }) => {
      const whatIsThis = userMessageAt(1, 'What is this?', run)

      assert.deepStrictEqual(ChatContextBuilder.build(Option.none(), [whatIsThis, ofWhat]), [
        whatIsThis,
        { author: 'user', text: label },
        ofWhat,
      ])
    },
  )

  it.each([
    { run: queuedRun, status: 'queued' },
    { run: startedRun, status: 'started' },
    { run: completedRun, status: 'completed' },
  ])('labels no question whose Run is $status', ({ run }) => {
    const messages = [userMessageAt(1, 'What is this?', run), assistantMessageAt(2, 'A photo.')]

    assert.deepStrictEqual(ChatContextBuilder.build(Option.none(), messages), messages)
  })
})
