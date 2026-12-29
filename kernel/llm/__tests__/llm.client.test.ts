// eslint-disable-next-line no-restricted-imports -- it asks the client LlmClient builds
import { AnthropicClient, type Generated } from '@effect/ai-anthropic'
import { assert, describe, it } from '@effect/vitest'
import {
  Array as Arr,
  Deferred,
  Effect,
  Fiber,
  Layer,
  Option,
  Redacted,
  Stream,
  Struct,
} from 'effect'
import { AiError } from 'effect/ai'
import {
  HttpClient,
  HttpClientError,
  type HttpClientRequest,
  HttpClientResponse,
} from 'effect/http'
import { Spy } from 'effect/testing'

import { assertSchemaEquals, ranWith } from '@app-template/packages/testing'

import type { LlmRequestUsage } from '#kernel/llm/llm-request-usage'
import { LlmUsageMeter } from '#kernel/llm/llm-usage-meter'
import { LlmClient } from '#kernel/llm/llm.client'
import {
  buildAnthropicAnswer,
  buildAnthropicEvent,
  buildAnthropicEvents,
  buildAnthropicStream,
} from '#testing/llm/anthropic.test-fake'

type Respond = (
  request: HttpClientRequest.HttpClientRequest,
) => Effect.Effect<Response, HttpClientError.HttpClientError>

const payload = {
  max_tokens: 16_000,
  messages: [{ content: 'Hi', role: 'user' }],
  model: 'claude-sonnet-5-5',
} satisfies typeof Generated.BetaCreateMessageParams.Encoded

const hello = buildAnthropicEvents(['Hel', 'lo, ', 'Ёж'])

/** An answer that began and has not ended: 11 bytes of text. */
const begun = [hello.start, ...hello.texts]

/** The same answer up to its `message_delta`, the `message_stop` still to come. */
const ended = [...begun, ...Arr.dropRight(hello.end, 1)]

const overloadedError = {
  error: { message: 'Overloaded', type: 'overloaded_error' },
  type: 'error',
}

const overloadedEvent = buildAnthropicEvent({ ...overloadedError, request_id: 'req_test' })

/** The form Anthropic's docs show, which the library's schema refuses. */
const overloadedEventOfNoRequest = buildAnthropicEvent(overloadedError)

/** Why an answer that never ended fails. */
const endedEarly = new AiError.InvalidResponseError({
  description: 'the stream ended before the answer did',
})

const overloaded = () =>
  Response.json(
    { error: { message: 'Overloaded', type: 'overloaded_error' }, request_id: null, type: 'error' },
    { status: 529 },
  )

const timedOut: Respond = (request) =>
  Effect.fail(
    new HttpClientError.HttpClientError({
      reason: new HttpClientError.TransportError({
        description: 'The operation timed out.',
        request,
      }),
    }),
  )

/** The connection's break, as `fetch` reports it on a body being read. */
const broken = Stream.fail(new Error('socket closed'))

/**
 * A scripted double: the request waits after `events`, or before any response where there are none
 * to send, and `interruptAt` ends once all it sent was read.
 */
function holdRequest(events: Option.Option<ReadonlyArray<string>>) {
  const read = Deferred.makeUnsafe<void>()
  const hold = Deferred.succeed(read, undefined)
  return {
    interruptAt: Deferred.await(read),
    respond: () =>
      Option.match(events, {
        onNone: () => hold.pipe(Effect.andThen(Effect.never)),
        onSome: (sent) =>
          Effect.succeed(
            buildAnthropicStream(sent, Stream.unwrap(hold.pipe(Effect.as(Stream.never)))),
          ),
      }),
  }
}

const bytesOf = (request: HttpClientRequest.HttpClientRequest) =>
  request.body._tag === 'Uint8Array'
    ? request.body.body.byteLength
    : assert.fail(`a request body of ${request.body._tag}`)

const createMessage = (client: AnthropicClient.Service) => client.createMessage({ payload })

/**
 * `ask` of the client a key builds, under a recorder provided around the call, over an `HttpClient`
 * that keeps each request's bytes and responds by `respond`, interrupted at `interruptAt` where a
 * case gives it; its exit, each usage the recorder was handed, and the bytes sent.
 */
const askMetered = Effect.fnUntraced(function* <A>(
  respond: Respond,
  ask: (client: AnthropicClient.Service) => Effect.Effect<A, AiError.AiError>,
  interruptAt: Effect.Effect<void> = Effect.never,
) {
  const recorded = Spy.effect((_usage: LlmRequestUsage) => Effect.void)
  const sentBytes = Spy.effect((_bytes: number) => Effect.void)
  const httpClient = HttpClient.make((request) =>
    sentBytes(bytesOf(request)).pipe(
      Effect.andThen(respond(request)),
      Effect.map((response) => HttpClientResponse.fromWeb(request, response)),
    ),
  )
  const layer = LlmClient.layerClientFromKey(Redacted.make('sk-test-key')).pipe(
    Layer.provide(Layer.succeed(HttpClient.HttpClient, httpClient)),
  )
  const asking = yield* Effect.gen(function* () {
    const client = yield* AnthropicClient.AnthropicClient
    return yield* ask(client)
  }).pipe(LlmUsageMeter.withRequestUsageRecorder(recorded), Effect.provide(layer), Effect.forkChild)

  yield* interruptAt.pipe(
    Effect.andThen(Fiber.interrupt(asking)),
    Effect.raceFirst(Fiber.await(asking)),
  )

  return {
    exit: yield* Fiber.await(asking),
    sentBytes: yield* ranWith(sentBytes),
    usages: yield* ranWith(recorded),
  }
})

describe('LlmClient.layerClientFromKey', () => {
  it.effect.each<{ name: string; respond: Respond }>([
    { name: 'answered', respond: () => Effect.succeed(buildAnthropicAnswer('Hello')) },
    {
      name: 'whose connection breaks once its answer ended',
      respond: () => Effect.succeed(buildAnthropicStream(ended, broken)),
    },
  ])(
    "createMessage $name hands the caller's recorder one answered usage, with the four token counts and the stop reason",
    ({ respond }) =>
      Effect.gen(function* () {
        const { usages } = yield* askMetered(respond, createMessage)

        assert.deepStrictEqual(usages, [
          {
            _tag: 'Answered',
            model: 'claude-sonnet-5-5',
            stopReason: 'end_turn',
            usage: {
              cacheReadTokens: 100,
              cacheWriteTokens: 20,
              inputTokens: 10,
              outputTokens: 5,
            },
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
      assert.deepStrictEqual(usages, [])
    }),
  )

  it.effect(
    'createMessage answers the message its events hold: each text whole, any other block as it opened, the stop reason and the output of its end',
    () => {
      const thinking = { signature: '', thinking: '', type: 'thinking' as const }
      const events = [
        hello.start,
        ...hello.texts,
        buildAnthropicEvent({ content_block: thinking, index: 1, type: 'content_block_start' }),
        buildAnthropicEvent({
          delta: { signature: 'signed', type: 'signature_delta' },
          index: 1,
          type: 'content_block_delta',
        }),
        ...hello.end,
      ]
      return Effect.gen(function* () {
        const { exit } = yield* askMetered(
          () => Effect.succeed(buildAnthropicStream(events)),
          createMessage,
        )

        const [message] = yield* exit
        assert.deepStrictEqual(Struct.pick(message, ['content', 'model', 'stop_reason']), {
          content: [{ text: 'Hello, Ёж', type: 'text' }, thinking],
          model: 'claude-sonnet-5-5',
          stop_reason: 'end_turn',
        })
        assert.strictEqual(message.usage.output_tokens, 5)
      })
    },
  )

  it.effect.each<{ name: string; respond: Respond; interruptAt?: Effect.Effect<void> }>([
    { name: 'cut by a timeout', respond: timedOut },
    { ...holdRequest(Option.none()), name: 'interrupted before its response' },
    { ...holdRequest(Option.some([])), name: 'interrupted before its answer began' },
  ])(
    "createMessage $name hands the caller's recorder one unanswered usage, with the request's bytes and max_tokens",
    ({ interruptAt, respond }) =>
      Effect.gen(function* () {
        const { usages, sentBytes } = yield* askMetered(respond, createMessage, interruptAt)

        assert.deepStrictEqual(usages, [
          {
            _tag: 'Unanswered',
            bytes: sentBytes[0] ?? assert.fail('no request sent'),
            maxTokens: 16_000,
            model: 'claude-sonnet-5-5',
          },
        ])
      }),
  )

  it.effect.each<{ name: string; respond: Respond; interruptAt?: Effect.Effect<void> }>([
    { ...holdRequest(Option.some(begun)), name: 'interrupted midway' },
    {
      name: 'whose connection breaks midway',
      respond: () => Effect.succeed(buildAnthropicStream(begun, broken)),
    },
    {
      name: 'whose stream ends midway',
      respond: () => Effect.succeed(buildAnthropicStream(begun)),
    },
    {
      name: 'overloaded midway',
      respond: () => Effect.succeed(buildAnthropicStream([...begun, overloadedEvent])),
    },
    {
      name: 'ended with no stop reason',
      respond: () => Effect.succeed(buildAnthropicAnswer('Hello, Ёж', null)),
    },
  ])(
    "createMessage $name hands the caller's recorder one partly answered usage, with the prompt's counts and the bytes of the text that came",
    ({ interruptAt, respond }) =>
      Effect.gen(function* () {
        const { usages } = yield* askMetered(respond, createMessage, interruptAt)

        assert.deepStrictEqual(usages, [
          {
            _tag: 'PartlyAnswered',
            model: 'claude-sonnet-5-5',
            textBytes: 11,
            usage: { cacheReadTokens: 100, cacheWriteTokens: 20, inputTokens: 10 },
          },
        ])
      }),
  )

  it.effect.each<{
    name: string
    respond: Respond
    reason: AiError.AiErrorReason
    isRetryable: boolean
  }>([
    {
      isRetryable: true,
      name: 'overloaded before its answer began',
      reason: new AiError.InternalProviderError({ description: 'overloaded_error: Overloaded' }),
      respond: () => Effect.succeed(buildAnthropicStream([overloadedEvent])),
    },
    {
      isRetryable: false,
      name: 'overloaded midway',
      reason: new AiError.InvalidResponseError({ description: 'overloaded_error: Overloaded' }),
      respond: () => Effect.succeed(buildAnthropicStream([...begun, overloadedEvent])),
    },
    {
      isRetryable: false,
      name: 'whose stream ends midway',
      reason: endedEarly,
      respond: () => Effect.succeed(buildAnthropicStream(begun)),
    },
    {
      isRetryable: false,
      name: 'ended with no stop reason',
      reason: endedEarly,
      respond: () => Effect.succeed(buildAnthropicAnswer('Hello, Ёж', null)),
    },
  ])(
    'createMessage $name fails saying so, retryable: $isRetryable',
    ({ isRetryable, reason, respond }) =>
      Effect.gen(function* () {
        const { exit } = yield* askMetered(respond, createMessage)

        const error = yield* Effect.flip(exit)
        assertSchemaEquals(
          AiError.AiError,
          error,
          AiError.make({ method: 'createMessage', module: 'LlmClient', reason }),
        )
        assert.strictEqual(error.isRetryable, isRetryable)
      }),
  )

  it.effect.each<{
    name: string
    respond: Respond
    reason: AiError.AiErrorReason['_tag']
    isRetryable: boolean
    description: string
  }>([
    {
      description: 'request_id',
      isRetryable: true,
      name: 'overloaded before its answer began, by an event the library cannot decode',
      reason: 'InternalProviderError',
      respond: () => Effect.succeed(buildAnthropicStream([overloadedEventOfNoRequest])),
    },
    {
      description: 'Failed to decode response',
      isRetryable: false,
      name: 'whose connection breaks midway',
      reason: 'InvalidResponseError',
      respond: () => Effect.succeed(buildAnthropicStream(begun, broken)),
    },
    {
      description: 'Failed to decode response',
      isRetryable: false,
      name: 'whose connection breaks once its answer ended',
      reason: 'InvalidResponseError',
      respond: () => Effect.succeed(buildAnthropicStream(ended, broken)),
    },
  ])(
    "createMessage $name fails with the library's text, retryable: $isRetryable",
    ({ description, isRetryable, reason, respond }) =>
      Effect.gen(function* () {
        const { exit } = yield* askMetered(respond, createMessage)

        const error = yield* Effect.flip(exit)
        assert.deepStrictEqual(
          { ...Struct.pick(error, ['method', 'module']), reason: error.reason._tag },
          { method: 'createMessage', module: 'LlmClient', reason },
        )
        assert.include(error.message, description)
        assert.strictEqual(error.isRetryable, isRetryable)
      }),
  )

  it.effect('createMessage answered with a tool call, which it cannot fold, dies saying so', () => {
    const toolCall = buildAnthropicEvent({
      delta: { partial_json: '{"a":1}', type: 'input_json_delta' },
      index: 0,
      type: 'content_block_delta',
    })
    return Effect.gen(function* () {
      const { exit } = yield* askMetered(
        () => Effect.succeed(buildAnthropicStream([hello.start, toolCall, ...hello.end])),
        createMessage,
      )

      const defect = yield* exit.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))
      assert.strictEqual(defect, 'LlmClient folds no tool call')
    })
  })

  it.effect('createMessageStream, whose requests it cannot record, dies saying so', () =>
    Effect.gen(function* () {
      const { exit, sentBytes } = yield* askMetered(timedOut, (client) =>
        client.createMessageStream({ payload }),
      )

      const defect = yield* exit.pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))
      assert.strictEqual(defect, 'LlmClient records no request of a streamed message')
      assert.deepStrictEqual(sentBytes, [])
    }),
  )
})
