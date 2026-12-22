import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Option, Schema } from 'effect'

import { ChatContextTokenizer } from '#chat/domain/chat/chat-context-tokenizer'
import { AssistantMessage, Message } from '#chat/domain/message/message.model'
import { CompletedRun } from '#chat/domain/run/run.model'
import {
  answeredBy,
  assistantMessageAt,
  runUsage,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'

const chars = (length: number) => 'x'.repeat(length)

/** Six messages of 100 characters each, a user's first, each reply with its completed Run. */
const even = Arr.makeBy(6, (i) =>
  i % 2 === 0 ? userMessageAt(i + 1, chars(100)) : assistantMessageAt(i + 1, chars(100)),
)

/** Six messages of 100 characters each, all the user's, each with its Run still queued. */
const asked = Arr.makeBy(6, (i) => userMessageAt(i + 1, chars(100)))

describe('ChatContextTokenizer.buildUsageTokensSize', () => {
  it("counts a usage's prompt tokens and its output's", () => {
    assert.strictEqual(ChatContextTokenizer.buildUsageTokensSize(runUsage), 135)
  })
})

describe('ChatContextTokenizer.buildTokensSize', () => {
  it.fails("counts the prompt's tokens and the reply's of the Run that wrote a message", () => {
    assert.strictEqual(
      ChatContextTokenizer.buildTokensSize(answeredBy(userMessageAt(1, 'Hi'))),
      135,
    )
  })

  it.fails('counts none for a message no completed Run wrote', () => {
    assert.strictEqual(ChatContextTokenizer.buildTokensSize(userMessageAt(1, 'Hi')), 0)
  })
})

/**
 * `messages` as read after a reply whose prompt and text held `tokens`: the last with the
 * completed Run of that usage, its own as a reply's, its newest as a user's.
 */
const sized = (messages: ReadonlyArray<Message>, tokens: number) => {
  const usage = { ...runUsage, outputTokens: 0, promptTokens: tokens }
  return Arr.map(messages, (message, index): Message =>
    index === messages.length - 1
      ? Message.match(message, {
          assistant: (reply) =>
            new AssistantMessage({ ...reply, run: new CompletedRun({ ...reply.run, usage }) }),
          user: (question) => answeredBy(question, usage),
        })
      : message,
  )
}

/** `messages` split before the message at `index`. */
const splitAt = (messages: ReadonlyArray<Message>, index: number) => ({
  dropped: Arr.take(messages, index),
  remain: Arr.drop(messages, index),
})

describe('ChatContextTokenizer.splitToCompact', () => {
  it.fails('drops the messages before the oldest whose tail holds at most 0.3 of the limit', () => {
    // 900 tokens over 600 characters: 300 tokens are 200 characters, the last two messages.
    const messages = sized(even, 900)

    assert.deepStrictEqual(
      ChatContextTokenizer.splitToCompact(messages, 1000),
      splitAt(messages, 4),
    )
  })

  it.fails(
    "starts what remains at an assistant's message when its tail is the oldest that fits",
    () => {
      const messages = sized(
        [
          userMessageAt(1, chars(300)),
          assistantMessageAt(2, chars(100)),
          userMessageAt(3, chars(200)),
          assistantMessageAt(4, chars(100)),
          userMessageAt(5, chars(100)),
          assistantMessageAt(6, chars(100)),
        ],
        900,
      )

      // 900 tokens over 900 characters: 300 characters fit, the last three messages.
      assert.deepStrictEqual(
        ChatContextTokenizer.splitToCompact(messages, 1000),
        splitAt(messages, 3),
      )
    },
  )

  it.fails('leaves the last message alone when not even its tail fits', () => {
    const messages = sized(
      [
        userMessageAt(1, chars(2000)),
        assistantMessageAt(2, chars(20_000)),
        userMessageAt(3, chars(500)),
        assistantMessageAt(4, chars(12_000)),
      ],
      9000,
    )

    assert.deepStrictEqual(
      ChatContextTokenizer.splitToCompact(messages, 10_000),
      splitAt(messages, 3),
    )
  })

  it.fails('drops none when the whole context fits 0.3 of the limit', () => {
    const messages = sized(even, 300)

    assert.deepStrictEqual(
      ChatContextTokenizer.splitToCompact(messages, 1000),
      splitAt(messages, 0),
    )
  })

  it.fails(
    'splits a context between 0.3 and 0.8 of the limit too, as its caller asks the policy',
    () => {
      // 500 tokens over 600 characters: 300 tokens are 360 characters, the last three messages.
      const messages = sized(even, 500)

      assert.deepStrictEqual(
        ChatContextTokenizer.splitToCompact(messages, 1000),
        splitAt(messages, 3),
      )
    },
  )

  it.fails(
    'reads the size from the last message a completed Run wrote, a later one holding none',
    () => {
      // As a compaction reads them: the last answered question, then the one not yet answered.
      const messages = [...sized(Arr.take(even, 5), 900), userMessageAt(6, chars(100))]

      assert.deepStrictEqual(
        ChatContextTokenizer.splitToCompact(messages, 1000),
        splitAt(messages, 4),
      )
    },
  )

  it.fails('drops none when no completed Run wrote a message', () => {
    assert.deepStrictEqual(ChatContextTokenizer.splitToCompact(asked, 1000), splitAt(asked, 0))
  })

  it('splits no messages into none dropped and none that remain', () => {
    assert.deepStrictEqual(ChatContextTokenizer.splitToCompact([], 1000), splitAt([], 0))
  })

  it.prop(
    'keeps every message once, in order, and leaves at least one',
    {
      limit: Schema.Int.check(Schema.isBetween({ maximum: 100_000, minimum: 1 })),
      messages: Schema.Array(Message).check(Schema.isBetweenLength(1, 8)),
    },
    ({ messages, limit }) => {
      const { dropped, remain } = ChatContextTokenizer.splitToCompact(messages, limit)

      assert.deepStrictEqual([...dropped, ...remain], messages)
      assert.isNotEmpty(remain)
    },
    { fails: true },
  )
})

describe('ChatContextTokenizer.splitToSummarise', () => {
  it.fails('summarises the messages the split drops', () => {
    const messages = sized(even, 900)

    assert.deepStrictEqual(ChatContextTokenizer.splitToSummarise(messages, 1000), {
      remain: Arr.drop(messages, 4),
      summarised: Arr.take(messages, 4),
    })
  })

  it.fails('summarises those that remain when the split drops none', () => {
    const messages = sized(even, 300)

    assert.deepStrictEqual(ChatContextTokenizer.splitToSummarise(messages, 1000), {
      remain: messages,
      summarised: messages,
    })
  })
})

describe('ChatContextTokenizer.buildWithContext', () => {
  const ofWhat = userMessageAt(3, 'Of what?')

  it('sends the messages of an uncut chat as they are', () => {
    assert.deepStrictEqual(ChatContextTokenizer.buildWithContext(Option.none(), [ofWhat]), [ofWhat])
  })

  it("opens a cut chat's messages with the summary its context holds", () => {
    const context = { compacted: 'They spoke of a photo.', headMessageId: ofWhat.id }

    assert.deepStrictEqual(ChatContextTokenizer.buildWithContext(Option.some(context), [ofWhat]), [
      {
        author: 'user',
        text: 'Earlier messages of this conversation are not shown to you. A summary of them:\n\nThey spoke of a photo.',
      },
      ofWhat,
    ])
  })
})
