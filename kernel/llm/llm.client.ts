// eslint-disable-next-line no-restricted-imports -- the client's one home
import { AnthropicClient, type Generated } from '@effect/ai-anthropic'
import {
  Array as Arr,
  Cause,
  type Config,
  Effect,
  Exit,
  Layer,
  Match,
  MutableList,
  Option,
  pipe,
  Predicate,
  type Redacted,
  Result,
  Stream,
  Tuple,
} from 'effect'
import { AiError } from 'effect/ai'
import type { HttpClient } from 'effect/http'

import { AppEnv } from '@app-template/kernel/config'

import { LlmCall } from '#kernel/llm/llm-call'
import { type LlmRequestUsage, LlmRequestUsageRecorder } from '#kernel/llm/llm-request-usage'

/** What came of a streamed message, in order. */
type MessageEvents = ReadonlyArray<AnthropicClient.MessageStreamEvent>

const findStart = (events: MessageEvents) =>
  Arr.findFirst(events, (event) => event.type === 'message_start')

const buildTexts = (events: MessageEvents) =>
  pipe(
    events,
    Arr.filter((event) => event.type === 'content_block_delta'),
    Arr.filterMap(({ delta, index }) =>
      delta.type === 'text_delta' ? Result.succeed({ index, text: delta.text }) : Result.failVoid,
    ),
  )

const joinTexts = (texts: ReturnType<typeof buildTexts>) =>
  Arr.join(
    Arr.map(texts, ({ text }) => text),
    '',
  )

/**
 * The message of `events` once its `message_delta` came, which ends its content. A block of no text,
 * such as thinking, stays as it opened: no caller of the app reads one.
 */
const buildMessage = (events: MessageEvents): Option.Option<Generated.BetaMessage> =>
  Option.gen(function* () {
    const { message } = yield* findStart(events)
    const { delta, usage } = yield* Arr.findLast(events, (event) => event.type === 'message_delta')
    const texts = buildTexts(events)
    const blocks = Arr.filter(events, (event) => event.type === 'content_block_start')
    return {
      ...message,
      ...delta,
      content: Arr.map(blocks, ({ content_block, index }) =>
        Arr.match(
          Arr.filter(texts, (text) => text.index === index),
          {
            onEmpty: () => content_block,
            onNonEmpty: (parts) => ({ text: joinTexts(parts), type: 'text' as const }),
          },
        ),
      ),
      usage: { ...message.usage, output_tokens: usage.output_tokens },
    }
  })

const byteLength = (text: string) => new TextEncoder().encode(text).byteLength

const buildPromptUsage = ({ usage }: Generated.BetaMessage) => ({
  cacheReadTokens: usage.cache_read_input_tokens ?? 0,
  cacheWriteTokens: usage.cache_creation_input_tokens ?? 0,
  inputTokens: usage.input_tokens,
})

/** What a request to `model` answered by `events` used, none before its answer began. */
const buildUsage = (model: string, events: MessageEvents): Option.Option<LlmRequestUsage> =>
  Option.map(findStart(events), ({ message: started }) =>
    Option.match(buildMessage(events), {
      onNone: () => ({
        _tag: 'PartlyAnswered',
        model,
        textBytes: byteLength(joinTexts(buildTexts(events))),
        usage: buildPromptUsage(started),
      }),
      onSome: (message) => ({
        _tag: 'Answered',
        model,
        stopReason: message.stop_reason,
        usage: { ...buildPromptUsage(message), outputTokens: message.usage.output_tokens },
      }),
    }),
  )

/**
 * A stream that failed after `events`: retryable while none of the answer came, as an overload the
 * provider sends in the stream; never once it began, as a resend is billed again.
 */
const buildStreamError = (events: MessageEvents, description: string) =>
  AiError.make({
    method: 'createMessage',
    module: 'LlmClient',
    reason: Option.match(findStart(events), {
      onNone: () => new AiError.InternalProviderError({ description }),
      onSome: () => new AiError.InvalidResponseError({ description }),
    }),
  })

/**
 * No answer came, yet the request may have reached the provider, which bills it: it was cut on its
 * way, or interrupted while it waited.
 */
const isUnanswered = Predicate.or(
  (cause: Cause.Cause<AiError.AiError>) => Cause.hasInterrupts(cause),
  (cause: Cause.Cause<AiError.AiError>) =>
    Cause.findErrorOption(cause).pipe(Option.exists((error) => LlmCall.isTransportError(error))),
)

/**
 * `client`, each request of its `createMessage` streamed, so an interrupt closes it, and
 * answered whole; handed as it ends to the `LlmRequestUsageRecorder` read at its start, in the
 * caller's fiber: answered with its usage, partly answered, or unanswered and known by what it sent.
 * A failure the provider answered (a 4xx, a 529) is billed by no one and recorded by none. Each
 * member is named, so one a library upgrade adds fails tsc here until it is recorded or forwarded.
 */
const recordRequests = (client: AnthropicClient.Service): AnthropicClient.Service => ({
  client: client.client,
  createMessage: Effect.fnUntraced(function* ({ payload, params }) {
    const record = yield* LlmRequestUsageRecorder
    const received = MutableList.make<AnthropicClient.MessageStreamEvent>()
    const keep = (event: AnthropicClient.MessageStreamEvent) =>
      Effect.sync(() => MutableList.append(received, event))

    return yield* Effect.gen(function* () {
      const [response, events] = yield* client.createMessageStream({ params, payload })
      yield* events.pipe(
        Stream.runForEach((event) =>
          Match.value(event).pipe(
            Match.discriminatorsExhaustive('type')({
              content_block_delta: (delta) => keep(delta),
              content_block_start: (start) => keep(start),
              content_block_stop: (stop) => keep(stop),
              error: ({ error }) => Effect.fail(error),
              message_delta: (delta) => keep(delta),
              message_start: (start) => keep(start),
              message_stop: (stop) => keep(stop),
            }),
          ),
        ),
        Effect.mapError(({ message }) => buildStreamError(MutableList.toArray(received), message)),
      )
      const all = MutableList.toArray(received)
      const message = yield* Effect.fromOption(buildMessage(all), () =>
        buildStreamError(all, 'the stream ended before the answer did'),
      )
      return Tuple.make(message, response)
    }).pipe(
      Effect.onExit((exit) =>
        Option.match(buildUsage(payload.model, MutableList.toArray(received)), {
          onNone: () =>
            Exit.isFailure(exit) && isUnanswered(exit.cause)
              ? record({
                  _tag: 'Unanswered',
                  // @effect-diagnostics-next-line globalJson:off -- only its length is read
                  bytes: byteLength(JSON.stringify({ ...payload, stream: true })),
                  maxTokens: payload.max_tokens,
                  model: payload.model,
                })
              : Effect.void,
          onSome: (usage) => record(usage),
        }),
      ),
    )
  }),
  createMessageStream: () => Effect.die('LlmClient records no request of a streamed message'),
  streamRequest: client.streamRequest,
})

/** Anthropic's client: a layer per source of its key, each metered. */
export class LlmClient {
  /**
   * Anthropic's client with `apiKey`, over the `HttpClient` in context, each request's usage
   * handed to the record its caller gives `LlmUsageMeter.withRequestUsageRecorder`.
   */
  static readonly layerClientFromKey = (
    apiKey: Redacted.Redacted,
  ): Layer.Layer<AnthropicClient.AnthropicClient, never, HttpClient.HttpClient> =>
    Layer.effect(
      AnthropicClient.AnthropicClient,
      AnthropicClient.make({ apiKey }).pipe(Effect.map((client) => recordRequests(client))),
    )

  /**
   * Anthropic's client with the key of `ANTHROPIC_API_KEY`, read as it is built, over the
   * `HttpClient` in context, metered as `layerClientFromKey`.
   */
  static readonly layerClientFromConfig: Layer.Layer<
    AnthropicClient.AnthropicClient,
    Config.ConfigError,
    HttpClient.HttpClient
  > = AppEnv.config.ANTHROPIC_API_KEY.pipe(
    Effect.map((apiKey) => LlmClient.layerClientFromKey(apiKey)),
    Layer.unwrap,
  )
}
