import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Option } from 'effect'
import { Prompt } from 'effect/ai'

import { ChatPromptBuilder } from '#chat/domain/chat/chat-prompt-builder'
import {
  assistantMessageAt,
  cancelledRun,
  summaryMessage,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'

const ofWhat = userMessageAt(3, 'Of what?')

/** What a prompt instructs, and the messages it sends after. */
const partsOf = ({ content }: Prompt.Prompt) => {
  const [first, ...messages] = content
  return {
    instructions: first?.role === 'system' ? first.content : undefined,
    messages: Prompt.fromMessages(messages),
  }
}

describe('ChatPromptBuilder.buildReply', () => {
  it("instructs the chat's assistant, over its context, each message by who says it", () => {
    const { instructions, messages } = partsOf(
      ChatPromptBuilder.buildReply(
        Option.some({ compacted: 'A summary.', headMessageId: ofWhat.id }),
        [ofWhat, assistantMessageAt(4, 'A cat.'), userMessageAt(5, 'Whose?', cancelledRun)],
      ),
    )

    assert.include(instructions, 'You are the assistant of a chat app')
    assert.deepStrictEqual(
      messages,
      Prompt.make([
        { content: summaryMessage('A summary.').text, role: 'user' },
        { content: 'Of what?', role: 'user' },
        { content: 'A cat.', role: 'assistant' },
        { content: 'Whose?', role: 'user' },
        { content: '[The user stopped this request before it was answered]', role: 'user' },
      ]),
    )
  })

  it("opens a chat's next prompt with the whole of its last one, so the provider's cached prefix holds", () => {
    const asked = [userMessageAt(1, 'What is this?'), assistantMessageAt(2, 'A photo.'), ofWhat]

    const last = ChatPromptBuilder.buildReply(Option.none(), asked)
    const next = ChatPromptBuilder.buildReply(Option.none(), [
      ...asked,
      assistantMessageAt(4, 'A cat.'),
      userMessageAt(5, 'Whose?'),
    ])

    assert.deepStrictEqual(Arr.take(next.content, last.content.length), last.content)
  })
})

describe('ChatPromptBuilder.buildSummary', () => {
  it("asks for a summary in one user message, the messages' transcript apart from the request", () => {
    const { instructions, messages } = partsOf(
      ChatPromptBuilder.buildSummary([ofWhat, assistantMessageAt(4, 'A cat.')]),
    )

    assert.include(instructions, 'You summarise the earlier part of a conversation')
    assert.deepStrictEqual(
      messages,
      Prompt.make(
        Arr.join(
          [
            '<conversation>',
            '<message author="user">',
            'Of what?',
            '</message>',
            '<message author="assistant">',
            'A cat.',
            '</message>',
            '</conversation>',
            '',
            'Summarise the conversation above.',
          ],
          '\n',
        ),
      ),
    )
  })
})

describe('ChatPromptBuilder.buildTitle', () => {
  it("asks for a title within the title's bound, over the text the chat opens with", () => {
    const { instructions, messages } = partsOf(
      ChatPromptBuilder.buildTitle('Plan a weekend in Lisbon'),
    )

    assert.include(instructions, 'Write a title of at most 120 characters')
    assert.deepStrictEqual(messages, Prompt.make('Plan a weekend in Lisbon'))
  })

  it('sends the opening of a longer text alone', () => {
    const { messages } = partsOf(
      ChatPromptBuilder.buildTitle(`${'a'.repeat(2_000)}${'b'.repeat(1_000)}`),
    )

    assert.deepStrictEqual(messages, Prompt.make('a'.repeat(2_000)))
  })
})
