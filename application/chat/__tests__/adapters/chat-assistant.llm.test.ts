import type { Generated } from '@effect/ai-anthropic'
import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, Clock, Context, Effect, Fiber, Layer, Option, Redacted, Ref } from 'effect'
import { HttpClient, type HttpClientRequest, HttpClientResponse } from 'effect/http'
import { TestClock } from 'effect/testing'

import { LlmCaller } from '@app-template/application/usage/contract'
import { type LlmAttempt, LlmAttempts, LlmClient } from '@app-template/kernel/llm'
import type { LlmError } from '@app-template/kernel/llm/model'

import { AssistantReply, ChatAssistant } from '#chat/adapters/chat-assistant.llm'
import { ChatTitle } from '#chat/domain/chat.model'
import type { ContextMessage } from '#chat/domain/message.model'
import { assistantMessageAt, owner, runUsage, userMessageAt } from '#testing/chat/chat.test-fixture'

type RequestBody = typeof Generated.BetaCreateMessageParams.Encoded

const readBody = (request: HttpClientRequest.HttpClientRequest): RequestBody =>
  request.body._tag === 'Uint8Array'
    ? JSON.parse(new TextDecoder().decode(request.body.body))
    : assert.fail(`a request body of ${request.body._tag}`)

/**
 * The chat's assistant over Anthropic's metered client and an `HttpClient` that keeps each request
 * body and its time, and responds to it by `respond`, given the number of requests sent before
 * it; each attempt the client reported, with the `LlmCaller` it ran under.
 */
function recordAnthropic(respond: (sentBefore: number) => Response) {
  const requests = Ref.makeUnsafe<
    ReadonlyArray<{ readonly body: RequestBody; readonly at: number }>
  >([])
  const reported = Ref.makeUnsafe<
    ReadonlyArray<{ readonly attempt: LlmAttempt; readonly context: Context.Context<never> }>
  >([])
  const httpClient = HttpClient.make((request) =>
    Clock.currentTimeMillis.pipe(
      Effect.flatMap((at) =>
        Ref.getAndUpdate(requests, (all) => Arr.append(all, { body: readBody(request), at })),
      ),
      Effect.map((before) => HttpClientResponse.fromWeb(request, respond(before.length))),
    ),
  )
  const layer = ChatAssistant.layer({
    replyModel: 'claude-sonnet-5-5',
    titleModel: 'claude-haiku-5-5',
  }).pipe(
    Layer.provide(LlmClient.layerClientMetered),
    Layer.provide([
      LlmClient.layerClientFromKey(Redacted.make('sk-test-key')),
      LlmAttempts.layerTest(reported),
    ]),
    Layer.provide(Layer.succeed(HttpClient.HttpClient, httpClient)),
  )
  return {
    bodies: Ref.get(requests).pipe(Effect.map(Arr.map(({ body }) => body))),
    sentAt: Ref.get(requests).pipe(Effect.map(Arr.map(({ at }) => at))),
    attempts: Ref.get(reported).pipe(
      Effect.map(
        Arr.map(({ attempt, context }) => ({
          attempt,
          caller: Context.getOption(context, LlmCaller),
        })),
      ),
    ),
    layer,
  }
}

/** A Messages API response whose one text block is `text`. */
const message = (text: string, stopReason: Generated.BetaStopReason = 'end_turn') =>
  Response.json({
    id: 'msg_test',
    type: 'message',
    role: 'assistant',
    model: 'claude-sonnet-5-5',
    content: [{ type: 'text', text }],
    stop_reason: stopReason,
    stop_sequence: null,
    usage: {
      cache_creation: null,
      cache_creation_input_tokens: 20,
      cache_read_input_tokens: 100,
      input_tokens: 10,
      output_tokens: 5,
      service_tier: null,
    },
  })

/** A Messages API error response. */
const apiError = (
  status: number,
  { text, headers = {} }: { readonly text: string; readonly headers?: Record<string, string> },
) =>
  Response.json(
    { type: 'error', error: { type: 'error', message: text }, request_id: null },
    { status, headers },
  )

const reply = Effect.fnUntraced(function* (messages: ReadonlyArray<ContextMessage>) {
  const assistant = yield* ChatAssistant
  return yield* assistant.reply(owner, messages)
})

const summarise = Effect.fnUntraced(function* (messages: ReadonlyArray<ContextMessage>) {
  const assistant = yield* ChatAssistant
  return yield* assistant.summarise(owner, messages)
})

const proposeTitle = Effect.fnUntraced(function* (text: string) {
  const assistant = yield* ChatAssistant
  return yield* assistant.proposeTitle(owner, text)
})

const hi = [userMessageAt(1, 'Hi')]

const lisbon = 'Plan a weekend in Lisbon'

/** An attempt answered with `message`'s usage, under the caller of `owner` asking for `purpose`. */
const answeredUnder = (
  purpose: LlmCaller['Service']['purpose'],
  {
    model = 'claude-sonnet-5-5',
    stopReason = 'end_turn',
  }: { readonly model?: string; readonly stopReason?: Generated.BetaStopReason } = {},
): { readonly attempt: LlmAttempt; readonly caller: Option.Option<LlmCaller['Service']> } => ({
  attempt: {
    _tag: 'Answered',
    model,
    usage: { inputTokens: 10, outputTokens: 5, cacheReadTokens: 100, cacheWriteTokens: 20 },
    stopReason,
  },
  caller: Option.some({ userId: owner, purpose }),
})

describe('ChatAssistant', () => {
  it.effect(
    "reply asks the reply's language model with the system prompt and each message as its text, and returns the language model's text, its name and the usage, the prompt's tokens counted with the cached ones",
    () => {
      const { bodies, layer } = recordAnthropic(() => message('Hello'))
      return Effect.gen(function* () {
        const answer = yield* reply([
          userMessageAt(1, 'What is this?'),
          assistantMessageAt(2, 'A photo.'),
        ])

        const [body] = yield* bodies
        assert.strictEqual(body?.model, 'claude-sonnet-5-5')
        assert.include(body?.system, 'You are the assistant of a chat app')
        assert.deepStrictEqual(body?.messages, [
          { role: 'user', content: [{ type: 'text', text: 'What is this?', cache_control: null }] },
          { role: 'assistant', content: [{ type: 'text', text: 'A photo.' }] },
        ])
        assertEquals(
          answer,
          new AssistantReply({
            text: 'Hello',
            usage: runUsage,
          }),
        )
      }).pipe(Effect.provide(layer))
    },
  )

  it.effect(
    "reply sends a chat's next request, at a later time, equal to the last one but for the messages it adds, the cache asked for",
    () => {
      const { bodies, layer } = recordAnthropic(() => message('A cat.'))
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

  it.effect(
    "summarise asks the reply's language model, under the summary's system prompt, with one user message of the messages' transcript and the request to summarise it, and returns its text",
    () => {
      const { bodies, layer } = recordAnthropic(() => message('They spoke of a cat.'))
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
            role: 'user',
            content: [
              {
                type: 'text',
                text: [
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
                ].join('\n'),
                cache_control: null,
              },
            ],
          },
        ])
        assert.strictEqual(summary, 'They spoke of a cat.')
      }).pipe(Effect.provide(layer))
    },
  )

  it.effect('summarise fails LlmError on a blank summary', () => {
    const { layer } = recordAnthropic(() => message('  '))
    return Effect.gen(function* () {
      const error = yield* summarise(hi).pipe(Effect.flip)

      assert.strictEqual(error._tag, 'LlmError')
    }).pipe(Effect.provide(layer))
  })

  it.effect(
    "proposeTitle asks the title's language model with the title instruction and the opening message, and returns the title trimmed",
    () => {
      const { bodies, layer } = recordAnthropic(() => message('{"title":"  Lisbon weekend \\n"}'))
      return Effect.gen(function* () {
        const title = yield* proposeTitle(lisbon)

        const [body] = yield* bodies
        assert.strictEqual(body?.model, 'claude-haiku-5-5')
        assert.include(body?.system, 'Write a title of at most 120 characters')
        assert.deepStrictEqual(body?.messages, [
          { role: 'user', content: [{ type: 'text', text: lisbon, cache_control: null }] },
        ])
        assert.strictEqual(title, ChatTitle.make('Lisbon weekend'))
      }).pipe(Effect.provide(layer))
    },
  )

  it.effect.each<{
    name: string
    ask: Effect.Effect<unknown, LlmError, ChatAssistant>
    answer: () => Response
    sentAt: ReadonlyArray<number>
    message: string
  }>([
    {
      name: 'reply on a 529',
      ask: reply(hi),
      answer: () => apiError(529, { text: 'Overloaded' }),
      sentAt: [0, 1_000, 3_000],
      message: 'Overloaded',
    },
    {
      name: 'reply on a 429 with retry-after 5',
      ask: reply(hi),
      answer: () => apiError(429, { text: 'Rate limited', headers: { 'retry-after': '5' } }),
      sentAt: [0, 5_000, 10_000],
      message: 'Rate limit',
    },
    {
      name: 'reply on a refusal',
      ask: reply(hi),
      answer: () => message('I cannot help with that.', 'refusal'),
      sentAt: [0],
      message: 'content-filter',
    },
    {
      name: 'reply on a blank text',
      ask: reply(hi),
      answer: () => message(' \n'),
      sentAt: [0],
      message: 'non-whitespace',
    },
    {
      name: 'proposeTitle on a title of 121 characters',
      ask: proposeTitle(lisbon),
      answer: () => message(JSON.stringify({ title: 'a'.repeat(121) })),
      sentAt: [0, 1_000, 3_000],
      message: '120',
    },
  ])(
    '$name fails with LlmError, its requests sent at $sentAt ms',
    ({ ask, answer, ...expected }) => {
      const { sentAt, layer } = recordAnthropic(answer)
      return Effect.gen(function* () {
        const failing = yield* ask.pipe(Effect.flip, Effect.forkChild)

        yield* TestClock.adjust('1 minute')

        const failure = yield* Fiber.join(failing)
        assertEquals(yield* sentAt, expected.sentAt)
        assert.include(failure.message, expected.message)
      }).pipe(Effect.provide(layer))
    },
  )

  it.effect.each<{
    name: string
    ask: Effect.Effect<unknown, LlmError, ChatAssistant>
    answer: string
    purpose: LlmCaller['Service']['purpose']
    model: string
  }>([
    {
      name: 'reply',
      ask: reply(hi),
      answer: 'Hello',
      purpose: 'reply',
      model: 'claude-sonnet-5-5',
    },
    {
      name: 'summarise',
      ask: summarise(hi),
      answer: 'They said hi.',
      purpose: 'summary',
      model: 'claude-sonnet-5-5',
    },
    {
      name: 'proposeTitle',
      ask: proposeTitle(lisbon),
      answer: '{"title":"Lisbon weekend"}',
      purpose: 'title',
      model: 'claude-haiku-5-5',
    },
  ])(
    "$name reports its one answered attempt under the user's LlmCaller for $purpose",
    ({ ask, answer, purpose, model }) => {
      const { attempts, layer } = recordAnthropic(() => message(answer))
      return Effect.gen(function* () {
        yield* ask

        assertEquals(yield* attempts, [answeredUnder(purpose, { model })])
      }).pipe(Effect.provide(layer))
    },
  )

  it.effect.each<{
    name: string
    ask: Effect.Effect<unknown, LlmError, ChatAssistant>
    answer: (sentBefore: number) => Response
    expected: Array<ReturnType<typeof answeredUnder>>
  }>([
    {
      name: 'reply answered 529, then ok, one: the 529 is not billed',
      ask: reply(hi),
      answer: (sentBefore) =>
        sentBefore === 0 ? apiError(529, { text: 'Overloaded' }) : message('Hello'),
      expected: [answeredUnder('reply')],
    },
    {
      name: 'proposeTitle whose title fails its schema three times, three, one per answer',
      ask: proposeTitle(lisbon),
      answer: () => message(JSON.stringify({ title: 'a'.repeat(121) })),
      expected: Arr.replicate(answeredUnder('title', { model: 'claude-haiku-5-5' }), 3),
    },
    {
      name: 'reply cut at max_tokens, one, max_tokens',
      ask: reply(hi),
      answer: () => message('Hel', 'max_tokens'),
      expected: [answeredUnder('reply', { stopReason: 'max_tokens' })],
    },
  ])(
    '$name: reports an answered attempt each time the provider answered',
    ({ ask, answer, expected }) => {
      const { attempts, layer } = recordAnthropic(answer)
      return Effect.gen(function* () {
        const asking = yield* ask.pipe(Effect.exit, Effect.forkChild)

        yield* TestClock.adjust('1 minute')

        yield* Fiber.join(asking)
        assertEquals(yield* attempts, expected)
      }).pipe(Effect.provide(layer))
    },
  )
})
