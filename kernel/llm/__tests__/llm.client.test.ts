import { AnthropicClient, type Generated } from '@effect/ai-anthropic'
import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, Effect, Fiber, Layer, Redacted, Ref } from 'effect'
import type { AiError } from 'effect/ai'
import {
  HttpClient,
  HttpClientError,
  type HttpClientRequest,
  HttpClientResponse,
} from 'effect/http'
import { TestClock } from 'effect/testing'

import { LlmClient } from '#kernel/llm/llm.client'
import { type LlmRequestUsage, LlmRequestUsageRecorder } from '#kernel/llm/llm-request-usage'

type Respond = (
  request: HttpClientRequest.HttpClientRequest,
) => Effect.Effect<Response, HttpClientError.HttpClientError>

const payload = {
  model: 'claude-sonnet-5-5',
  max_tokens: 16_000,
  messages: [{ role: 'user', content: 'Hi' }],
} satisfies typeof Generated.BetaCreateMessageParams.Encoded

/** A Messages API response, its usage the four counts a call is billed by. */
const answered = () =>
  Response.json({
    id: 'msg_test',
    type: 'message',
    role: 'assistant',
    model: 'claude-sonnet-5-5',
    content: [{ type: 'text', text: 'Hello' }],
    stop_reason: 'end_turn',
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

const overloaded = () =>
  Response.json(
    { type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' }, request_id: null },
    { status: 529 },
  )

const timedOut: Respond = (request) =>
  Effect.fail(
    new HttpClientError.HttpClientError({
      reason: new HttpClientError.TransportError({
        request,
        description: 'The operation timed out.',
      }),
    }),
  )

const bytesOf = (request: HttpClientRequest.HttpClientRequest) =>
  request.body._tag === 'Uint8Array'
    ? request.body.body.byteLength
    : assert.fail(`a request body of ${request.body._tag}`)

const createMessage = (client: AnthropicClient.Service) => client.createMessage({ payload })

/**
 * `ask` of the metered client, under a recorder provided around the call, over an `HttpClient`
 * that keeps each request's bytes and responds by `respond`, interrupted after 10 minutes; its
 * exit, each usage the recorder was handed, and the bytes sent.
 */
const askMetered = Effect.fnUntraced(function* (
  respond: Respond,
  ask: (client: AnthropicClient.Service) => Effect.Effect<unknown, AiError.AiError>,
) {
  const recorded = Ref.makeUnsafe<ReadonlyArray<LlmRequestUsage>>([])
  const sentBytes = Ref.makeUnsafe<ReadonlyArray<number>>([])
  const httpClient = HttpClient.make((request) =>
    Ref.update(sentBytes, (all) => Arr.append(all, bytesOf(request))).pipe(
      Effect.andThen(respond(request)),
      Effect.map((response) => HttpClientResponse.fromWeb(request, response)),
    ),
  )
  const layer = LlmClient.layerClientMetered.pipe(
    Layer.provide(LlmClient.layerClientFromKey(Redacted.make('sk-test-key'))),
    Layer.provide(Layer.succeed(HttpClient.HttpClient, httpClient)),
  )
  const asking = yield* Effect.gen(function* () {
    const client = yield* AnthropicClient.AnthropicClient
    return yield* ask(client)
  }).pipe(
    Effect.provideService(LlmRequestUsageRecorder, (usage) =>
      Ref.update(recorded, (all) => Arr.append(all, usage)),
    ),
    Effect.provide(layer),
    Effect.timeout('10 minutes'),
    Effect.forkChild,
  )

  yield* TestClock.adjust('10 minutes')

  return {
    exit: yield* Fiber.await(asking),
    usages: yield* Ref.get(recorded),
    sentBytes: yield* Ref.get(sentBytes),
  }
})

describe('LlmClient.layerClientMetered', () => {
  it.effect(
    "createMessage answered hands the caller's recorder one answered usage, with the four token counts and the stop reason",
    () =>
      Effect.gen(function* () {
        const { usages } = yield* askMetered(() => Effect.succeed(answered()), createMessage)

        assertEquals(usages, [
          {
            _tag: 'Answered',
            model: 'claude-sonnet-5-5',
            usage: {
              inputTokens: 10,
              outputTokens: 5,
              cacheReadTokens: 100,
              cacheWriteTokens: 20,
            },
            stopReason: 'end_turn',
          },
        ])
      }),
  )

  it.effect('createMessage answered 529, which is not billed, records no usage', () =>
    Effect.gen(function* () {
      const { usages, sentBytes } = yield* askMetered(
        () => Effect.succeed(overloaded()),
        createMessage,
      )

      assert.strictEqual(sentBytes.length, 1)
      assertEquals(usages, [])
    }),
  )

  it.effect.each<{ name: string; respond: Respond }>([
    { name: 'cut by a timeout', respond: timedOut },
    { name: 'interrupted while it waits', respond: () => Effect.never },
  ])(
    "createMessage $name hands the caller's recorder one unanswered usage, with the request's bytes and max_tokens",
    ({ respond }) =>
      Effect.gen(function* () {
        const { usages, sentBytes } = yield* askMetered(respond, createMessage)

        assertEquals(usages, [
          {
            _tag: 'Unanswered',
            model: 'claude-sonnet-5-5',
            bytes: sentBytes[0] ?? assert.fail('no request sent'),
            maxTokens: 16_000,
          },
        ])
      }),
  )

  it.effect('createMessageStream, whose requests it cannot meter, dies saying so', () =>
    Effect.gen(function* () {
      const { exit, sentBytes } = yield* askMetered(timedOut, (client) =>
        client.createMessageStream({ payload }),
      )

      const defect = yield* exit.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))
      assert.strictEqual(
        defect,
        'LlmClient.layerClientMetered records no request of a streamed message',
      )
      assertEquals(sentBytes, [])
    }),
  )
})
