import { assert, describe, it } from '@effect/vitest'
import { Option } from 'effect'

import { ChatMessagePromptBuilder } from '#chat/domain/chat-llm/chat-message-prompt-builder'
import {
  assistantMessageAt,
  cancelledRun,
  completedRun,
  failedRun,
  queuedRun,
  startedRun,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'

describe('ChatMessagePromptBuilder.buildMessages', () => {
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
  ])('follows a question whose Run is $status with a label of its own', ({ label, run }) => {
    const question = userMessageAt(1, 'What is this?', run)

    assert.deepStrictEqual(ChatMessagePromptBuilder.buildMessages(question), [
      question,
      { author: 'user', text: label },
    ])
  })

  it.each([
    { run: queuedRun, status: 'queued' },
    { run: startedRun, status: 'started' },
    { run: completedRun, status: 'completed' },
  ])('sends a question whose Run is $status alone', ({ run }) => {
    const question = userMessageAt(1, 'What is this?', run)

    assert.deepStrictEqual(ChatMessagePromptBuilder.buildMessages(question), [question])
  })

  it("sends an assistant's message alone", () => {
    const reply = assistantMessageAt(2, 'A photo.')

    assert.deepStrictEqual(ChatMessagePromptBuilder.buildMessages(reply), [reply])
  })
})

describe('ChatMessagePromptBuilder.buildPrompt', () => {
  const ofWhat = userMessageAt(3, 'Of what?')

  it('sends the messages of a chat never compacted as they are', () => {
    assert.deepStrictEqual(
      ChatMessagePromptBuilder.buildPrompt({ compacted: Option.none(), messages: [ofWhat] }),
      [ofWhat],
    )
  })

  it("opens a compacted chat's messages with the summary its context holds", () => {
    const compacted = { headMessageId: ofWhat.id, summary: 'They spoke of a photo.' }

    assert.deepStrictEqual(
      ChatMessagePromptBuilder.buildPrompt({
        compacted: Option.some(compacted),
        messages: [ofWhat],
      }),
      [
        {
          author: 'user',
          text: 'Earlier messages of this conversation are not shown to you. A summary of them:\n\nThey spoke of a photo.',
        },
        ofWhat,
      ],
    )
  })

  it('sends an unanswered question with its label before the next question', () => {
    const whatIsThis = userMessageAt(1, 'What is this?', cancelledRun)

    assert.deepStrictEqual(
      ChatMessagePromptBuilder.buildPrompt({
        compacted: Option.none(),
        messages: [whatIsThis, ofWhat],
      }),
      [
        whatIsThis,
        { author: 'user', text: '[The user stopped this request before it was answered]' },
        ofWhat,
      ],
    )
  })
})
