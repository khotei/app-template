import { Generated } from '@effect/ai-anthropic'
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Clock, Effect, Fiber, Layer, Redacted, Ref, Schema } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'
import { Spy, TestClock } from 'effect/testing'

import { LlmClient } from '@app-template/kernel/llm'
import { LlmError, type LlmRequestUsage, LlmUsageMeter } from '@app-template/kernel/llm/model'
import { buildAnthropicAnswer } from '@app-template/kernel/llm/testing'
import { ranWith } from '@app-template/packages/testing'

import { ChatTitle } from '#chat/domain/chat/chat.model'
import type { ContextMessage } from '#chat/domain/message/message.model'
import { ChatAssistant } from '#chat/infra/adapters/chat-assistant.llm'
import { assistantMessageAt, runUsage, userMessageAt } from '#testing/chat/chat.test-fixture'

const RequestBody = Schema.fromJsonString(Schema.toEncoded(Generated.BetaCreateMessageParams))
type RequestBody = typeof RequestBody.Type

const hi = [userMessageAt(1, 'Hi')]

const lisbon = 'Plan a weekend in Lisbon'

/** A request answered with `buildAnthropicAnswer`'s usage. */
const answered = ({
  model = 'claude-sonnet-5-5',
  stopReason = 'end_turn',
}: {
  readonly model?: string
  readonly stopReason?: Generated.BetaStopReason
} = {}): LlmRequestUsage => ({
  _tag: 'Answered',
  model,
  stopReason,
  usage: { cacheReadTokens: 100, cacheWriteTokens: 20, inputTokens: 10, outputTokens: 5 },
})

/**
 * The chat's assistant over the metered client a key builds and an `HttpClient` that keeps each
 * request body and its time, and responds to it by `respond`, given the number of requests sent
 * before it; a recorder for a case to provide around a call, and each usage it was handed.
 */
function recordAnthropic(respond: (sentBefore: number) => Response) {
  const requests = Ref.makeUnsafe<
    ReadonlyArray<{ readonly body: RequestBody; readonly at: number }>
  >([])
  const recorder = Spy.effect((_usage: LlmRequestUsage) => Effect.void)
  const httpClient = HttpClient.make((request) => {
    const body =
      request.body._tag === 'Uint8Array'
        ? Schema.decodeUnknownSync(RequestBody, { onExcessProperty: 'error' })(
            new TextDecoder().decode(request.body.body),
          )
        : assert.fail(`a request body of ${request.body._tag}`)
    return Clock.currentTimeMillis.pipe(
      Effect.flatMap((at) => Ref.getAndUpdate(requests, (all) => Arr.append(all, { at, body }))),
      Effect.map((before) => HttpClientResponse.fromWeb(request, respond(before.length))),
    )
  })
  const layer = ChatAssistant.layer({
    replyModel: 'claude-sonnet-5-5',
    titleModel: 'claude-haiku-5-5',
  }).pipe(
    Layer.provide(LlmClient.layerClientFromKey(Redacted.make('sk-test-key'))),
    Layer.provide(Layer.succeed(HttpClient.HttpClient, httpClient)),
  )
  return {
    bodies: Ref.get(requests).pipe(Effect.map((all) => Arr.map(all, ({ body }) => body))),
    layer,
    recorder,
    sentAt: Ref.get(requests).pipe(Effect.map((all) => Arr.map(all, ({ at }) => at))),
    usages: ranWith(recorder),
  }
}

/** A Messages API error response. */
const apiError = (
  status: number,
  { text, headers = {} }: { readonly text: string; readonly headers?: Record<string, string> },
) =>
  Response.json(
    { error: { message: text, type: 'error' }, request_id: null, type: 'error' },
    { headers, status },
  )

const reply = Effect.fnUntraced(function* (messages: ReadonlyArray<ContextMessage>) {
  const assistant = yield* ChatAssistant
  return yield* assistant.reply(messages)
})

const summarise = Effect.fnUntraced(function* (messages: ReadonlyArray<ContextMessage>) {
  const assistant = yield* ChatAssistant
  return yield* assistant.summarise(messages)
})

const proposeTitle = Effect.fnUntraced(function* (text: string) {
  const assistant = yield* ChatAssistant
  return yield* assistant.proposeTitle(text)
})

describe('ChatAssistant', () => {
  describe('reply', () => {
    it.effect(
      "asks the reply's language model with the system prompt and each message as its text, and returns the language model's text, its name and the usage, the prompt's tokens counted with the cached ones",
      () => {
        const { bodies, layer } = recordAnthropic(() => buildAnthropicAnswer('Hello'))
        return Effect.gen(function* () {
          const answer = yield* reply([
            userMessageAt(1, 'What is this?'),
            assistantMessageAt(2, 'A photo.'),
          ])

          const [body] = yield* bodies
          assert.strictEqual(body?.model, 'claude-sonnet-5-5')
          assert.include(body?.system, 'You are the assistant of a chat app')
          assert.deepStrictEqual(body?.messages, [
            {
              content: [{ cache_control: null, text: 'What is this?', type: 'text' }],
              role: 'user',
            },
            { content: [{ text: 'A photo.', type: 'text' }], role: 'assistant' },
          ])
          assert.deepStrictEqual(answer, { text: 'Hello', usage: runUsage })
        }).pipe(Effect.provide(layer))
      },
    )

    it.effect.each([
      { answer: ' Sure.\n', name: 'keeps the whitespace around its text', text: ' Sure.\n' },
      {
        answer: 'a\u0000b',
        name: 'drops each U+0000 of its text, which a message refuses',
        text: 'ab',
      },
    ])('$name', ({ answer, text }) => {
      const { layer } = recordAnthropic(() => buildAnthropicAnswer(answer))
      return Effect.gen(function* () {
        assert.deepStrictEqual(yield* reply(hi), { text, usage: runUsage })
      }).pipe(Effect.provide(layer))
    })

    it.effect(
      "sends a chat's next request, at a later time, equal to the last one but for the messages it adds, the cache asked for",
      () => {
        const { bodies, layer } = recordAnthropic(() => buildAnthropicAnswer('A cat.'))
        const asked = [
          userMessageAt(1, 'What is this?'),
          assistantMessageAt(2, 'A photo.'),
          userMessageAt(3, 'Of what?'),
        ]
        return Effect.gen(function* () {
          yield* reply(asked)
          yield* TestClock.adjust('1 minute')

          yield* reply([...asked, assistantMessageAt(4, 'A cat.'), userMessageAt(5, 'Whose?')])

          const [last, next] = yield* bodies
          assert.deepStrictEqual(last?.cache_control, { type: 'ephemeral' })
          assert.deepStrictEqual(Arr.take(next?.messages ?? [], asked.length), last?.messages)
          assert.deepStrictEqual({ ...next, messages: [] }, { ...last, messages: [] })
        }).pipe(Effect.provide(layer))
      },
    )
  })

  describe('summarise', () => {
    it.effect(
      "asks the reply's language model, under the summary's system prompt, with one user message of the messages' transcript and the request to summarise it, and returns its text",
      () => {
        const { bodies, layer } = recordAnthropic(() =>
          buildAnthropicAnswer('They spoke of a cat.'),
        )
        return Effect.gen(function* () {
          const summary = yield* summarise([
            userMessageAt(3, 'Of what?'),
            assistantMessageAt(4, 'A cat.'),
          ])

          const [body] = yield* bodies
          assert.strictEqual(body?.model, 'claude-sonnet-5-5')
          assert.include(body?.system, 'You summarise the earlier part of a conversation')
          assert.deepStrictEqual(body?.messages, [
            {
              content: [
                {
                  cache_control: null,
                  text: Arr.join(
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
                  type: 'text',
                },
              ],
              role: 'user',
            },
          ])
          assert.strictEqual(summary, 'They spoke of a cat.')
        }).pipe(Effect.provide(layer))
      },
    )

    it.effect("drops each U+0000 of its text, which the chat's context cannot store", () => {
      const { layer } = recordAnthropic(() =>
        buildAnthropicAnswer('They\u0000 spoke of a\u0000 cat.'),
      )
      return Effect.gen(function* () {
        assert.strictEqual(yield* summarise(hi), 'They spoke of a cat.')
      }).pipe(Effect.provide(layer))
    })

    it.effect('fails LlmError on a blank summary', () => {
      const { layer } = recordAnthropic(() => buildAnthropicAnswer('  '))
      return Effect.gen(function* () {
        const error = yield* summarise(hi).pipe(Effect.flip)

        assert.instanceOf(error, LlmError)
        assert.strictEqual(error.message, 'a blank summary')
      }).pipe(Effect.provide(layer))
    })
  })

  describe('proposeTitle', () => {
    it.effect(
      "asks the title's language model with the title instruction and the opening message, and returns the title trimmed",
      () => {
        const { bodies, layer } = recordAnthropic(() =>
          buildAnthropicAnswer('{"title":"  Lisbon weekend \\n"}'),
        )
        return Effect.gen(function* () {
          const title = yield* proposeTitle(lisbon)

          const [body] = yield* bodies
          assert.strictEqual(body?.model, 'claude-haiku-5-5')
          assert.include(body?.system, 'Write a title of at most 120 characters')
          assert.deepStrictEqual(body?.messages, [
            { content: [{ cache_control: null, text: lisbon, type: 'text' }], role: 'user' },
          ])
          assert.strictEqual(title, ChatTitle.make('Lisbon weekend'))
        }).pipe(Effect.provide(layer))
      },
    )
  })

  it.effect.each<{
    name: string
    ask: Effect.Effect<unknown, LlmError, ChatAssistant>
    answer: () => Response
    sentAt: ReadonlyArray<number>
    message: string
  }>([
    {
      answer: () => apiError(529, { text: 'Overloaded' }),
      ask: reply(hi),
      message: 'Overloaded',
      name: 'reply on a 529',
      sentAt: [0, 1_000, 3_000],
    },
    {
      answer: () => apiError(429, { headers: { 'retry-after': '5' }, text: 'Rate limited' }),
      ask: reply(hi),
      message: 'Rate limit',
      name: 'reply on a 429 with retry-after 5',
      sentAt: [0, 5_000, 10_000],
    },
    {
      answer: () => buildAnthropicAnswer('I cannot help with that.', 'refusal'),
      ask: reply(hi),
      message: 'content-filter',
      name: 'reply on a refusal',
      sentAt: [0],
    },
    {
      answer: () => buildAnthropicAnswer(' \n'),
      ask: reply(hi),
      message: 'non-whitespace',
      name: 'reply on a blank text',
      sentAt: [0],
    },
    {
      answer: () => buildAnthropicAnswer(''),
      ask: reply(hi),
      message: 'non-whitespace',
      name: 'reply on an empty text',
      sentAt: [0],
    },
    {
      answer: () => buildAnthropicAnswer('\u0000 '),
      ask: reply(hi),
      message: 'non-whitespace',
      name: 'reply on a text blank once its U+0000 is dropped',
      sentAt: [0],
    },
    {
      answer: () => apiError(529, { text: 'Overloaded' }),
      ask: summarise(hi),
      message: 'Overloaded',
      name: 'summarise on a 529',
      sentAt: [0, 1_000, 3_000],
    },
    {
      answer: () => buildAnthropicAnswer(JSON.stringify({ title: 'a'.repeat(121) })),
      ask: proposeTitle(lisbon),
      message: '120',
      name: 'proposeTitle on a title of 121 characters',
      sentAt: [0, 1_000, 3_000],
    },
  ])(
    '$name fails with LlmError, its requests sent at $sentAt ms',
    ({ ask, answer, ...expected }) => {
      const { sentAt, layer } = recordAnthropic(answer)
      return Effect.gen(function* () {
        const failing = yield* ask.pipe(Effect.flip, Effect.forkChild)

        yield* TestClock.adjust('1 minute')

        const failure = yield* Fiber.join(failing)
        assert.deepStrictEqual(yield* sentAt, expected.sentAt)
        assert.instanceOf(failure, LlmError)
        assert.include(failure.message, expected.message)
      }).pipe(Effect.provide(layer))
    },
  )

  it.effect.each<{
    name: string
    ask: Effect.Effect<unknown, LlmError, ChatAssistant>
    answer: string
    model: string
  }>([
    {
      answer: 'Hello',
      ask: reply(hi),
      model: 'claude-sonnet-5-5',
      name: 'reply',
    },
    {
      answer: 'They said hi.',
      ask: summarise(hi),
      model: 'claude-sonnet-5-5',
      name: 'summarise',
    },
    {
      answer: '{"title":"Lisbon weekend"}',
      ask: proposeTitle(lisbon),
      model: 'claude-haiku-5-5',
      name: 'proposeTitle',
    },
  ])(
    '$name hands its answered usage to the recorder provided around it, as a chat service bills it',
    ({ ask, answer, model }) => {
      const { recorder, usages, layer } = recordAnthropic(() => buildAnthropicAnswer(answer))
      return Effect.gen(function* () {
        yield* ask.pipe(LlmUsageMeter.withRequestUsageRecorder(recorder))

        assert.deepStrictEqual(yield* usages, [answered({ model })])
      }).pipe(Effect.provide(layer))
    },
  )

  it.effect.each<{
    name: string
    ask: Effect.Effect<unknown, LlmError, ChatAssistant>
    answer: (sentBefore: number) => Response
    expected: Array<LlmRequestUsage>
  }>([
    {
      answer: (sentBefore) =>
        sentBefore === 0 ? apiError(529, { text: 'Overloaded' }) : buildAnthropicAnswer('Hello'),
      ask: reply(hi),
      expected: [answered()],
      name: 'reply answered 529, then ok, one: the 529 is not billed',
    },
    {
      answer: () => buildAnthropicAnswer(JSON.stringify({ title: 'a'.repeat(121) })),
      ask: proposeTitle(lisbon),
      expected: Arr.replicate(answered({ model: 'claude-haiku-5-5' }), 3),
      name: 'proposeTitle whose title fails its schema three times, three, one per answer',
    },
    {
      answer: () => buildAnthropicAnswer('Hel', 'max_tokens'),
      ask: reply(hi),
      expected: [answered({ stopReason: 'max_tokens' })],
      name: 'reply cut at max_tokens, one, max_tokens',
    },
  ])(
    '$name: hands an answered usage to the recorder each time the provider answered',
    ({ ask, answer, expected }) => {
      const { recorder, usages, layer } = recordAnthropic(answer)
      return Effect.gen(function* () {
        const asking = yield* ask.pipe(
          LlmUsageMeter.withRequestUsageRecorder(recorder),
          Effect.exit,
          Effect.forkChild,
        )

        yield* TestClock.adjust('1 minute')

        yield* Fiber.join(asking)
        assert.deepStrictEqual(yield* usages, expected)
      }).pipe(Effect.provide(layer))
    },
  )
})
