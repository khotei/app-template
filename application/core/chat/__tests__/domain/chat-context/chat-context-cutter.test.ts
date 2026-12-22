import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Schema } from 'effect'

import { ChatContextCutter } from '#chat/domain/chat-context/chat-context-cutter'
import { AssistantMessage, Message } from '#chat/domain/message/message.model'
import { CompletedRun } from '#chat/domain/run/run.model'
import {
  answeredBy,
  assistantMessageAt,
  failedRun,
  queuedRun,
  runUsage,
  startedRun,
  userMessageAt,
} from '#testing/chat/chat.test-fixture'

const chars = (length: number) => 'x'.repeat(length)

/** Six messages of 100 characters each, a user's first, each reply with its completed Run. */
const even = Arr.makeBy(6, (i) =>
  i % 2 === 0 ? userMessageAt(i + 1, chars(100)) : assistantMessageAt(i + 1, chars(100)),
)

/** Six messages of 100 characters each, all the user's, each with its Run still queued. */
const asked = Arr.makeBy(6, (i) => userMessageAt(i + 1, chars(100)))

/**
 * `messages` as read after a reply whose prompt and text held `tokens`, half each: the last with
 * the completed Run of that usage, its own as a reply's, its newest as a user's.
 */
const sized = (messages: ReadonlyArray<Message>, tokens: number) => {
  const usage = { ...runUsage, outputTokens: tokens / 2, promptTokens: tokens / 2 }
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

/** `messages` cut before the message at `index`, which drops some: those before it summarised. */
const cutBefore = (messages: ReadonlyArray<Message>, index: number) => ({
  remain: Arr.drop(messages, index),
  summarised: Arr.take(messages, index),
})

describe('ChatContextCutter.cut', () => {
  it("summarises the messages before the oldest whose tail holds at most 0.3 of the limit, sized by the prompt's tokens with the reply's", () => {
    // 900 tokens over 600 characters: 300 tokens are 200 characters, the last two messages.
    const messages = sized(even, 900)

    assert.deepStrictEqual(ChatContextCutter.cut(messages, 1000), cutBefore(messages, 4))
  })

  it("starts what remains at an assistant's message when its tail is the oldest that fits", () => {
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
    assert.deepStrictEqual(ChatContextCutter.cut(messages, 1000), cutBefore(messages, 3))
  })

  it('leaves the last message alone when not even its tail fits', () => {
    const messages = sized(
      [
        userMessageAt(1, chars(2000)),
        assistantMessageAt(2, chars(20_000)),
        userMessageAt(3, chars(500)),
        assistantMessageAt(4, chars(12_000)),
      ],
      9000,
    )

    assert.deepStrictEqual(ChatContextCutter.cut(messages, 10_000), cutBefore(messages, 3))
  })

  it('summarises those that remain when the whole context fits 0.3 of the limit', () => {
    const messages = sized(even, 300)

    assert.deepStrictEqual(ChatContextCutter.cut(messages, 1000), {
      remain: messages,
      summarised: messages,
    })
  })

  it('cuts a context between 0.3 and 0.8 of the limit too, as its caller asks the policy', () => {
    // 500 tokens over 600 characters: 300 tokens are 360 characters, the last three messages.
    const messages = sized(even, 500)

    assert.deepStrictEqual(ChatContextCutter.cut(messages, 1000), cutBefore(messages, 3))
  })

  it.each([
    { run: queuedRun, status: 'queued' },
    { run: startedRun, status: 'started' },
    { run: failedRun, status: 'failed' },
  ])(
    'reads the size from the last message a completed Run wrote, a later one with a $status Run holding none',
    ({ run }) => {
      // As a cut reads them: the last answered question, then the one its Run has not answered.
      const messages = [...sized(Arr.take(even, 5), 900), userMessageAt(6, chars(100), run)]

      assert.deepStrictEqual(ChatContextCutter.cut(messages, 1000), cutBefore(messages, 4))
    },
  )

  it('summarises every message when no completed Run wrote one', () => {
    assert.deepStrictEqual(ChatContextCutter.cut(asked, 1000), {
      remain: asked,
      summarised: asked,
    })
  })

  it('cuts no messages into none summarised and none that remain', () => {
    assert.deepStrictEqual(ChatContextCutter.cut([], 1000), { remain: [], summarised: [] })
  })

  it.prop(
    'leaves a tail of at least one message and summarises those before it, or all when none are',
    {
      limit: Schema.Int.check(Schema.isBetween({ maximum: 100_000, minimum: 1 })),
      messages: Schema.Array(Message).check(Schema.isBetweenLength(1, 8)),
    },
    ({ messages, limit }) => {
      const { remain, summarised } = ChatContextCutter.cut(messages, limit)

      const head = messages.length - remain.length
      assert.isNotEmpty(remain)
      assert.deepStrictEqual(remain, Arr.drop(messages, head))
      assert.deepStrictEqual(summarised, head === 0 ? messages : Arr.take(messages, head))
    },
  )
})
