import { AnthropicClient } from '@effect/ai-anthropic'
import {
  Cause,
  type Config,
  Duration,
  Effect,
  Exit,
  Layer,
  Option,
  Predicate,
  type Redacted,
} from 'effect'
import type { AiError } from 'effect/ai'
import { FetchHttpClient, HttpClient } from 'effect/http'

import { anthropicApiKey } from '@app-template/kernel/config'

import { LlmCall } from '#kernel/llm/llm-call'
import { type LlmRequestUsage, LlmRequestUsageRecorder } from '#kernel/llm/llm-request-usage'

// WORKAROUND(no issue): Bun's `fetch` cuts a request that receives nothing for 360 s, and an answer
// of 16 000 tokens arrives whole only at the end, so the idle limit is raised to 10 minutes,
// Anthropic SDK's own; it goes when the answer streams.
const answerIdleLimit: BunFetchRequestInit = { timeout: Duration.toMillis(Duration.minutes(10)) }

/** Anthropic's client: a layer per source of its key, each metered. */
export class LlmClient {
  /**
   * Anthropic's client with `apiKey`, over the `HttpClient` in context, each request's usage
   * handed to the record its caller gives `withRequestUsageRecorder`.
   */
  static readonly layerClientFromKey = (
    apiKey: Redacted.Redacted,
  ): Layer.Layer<AnthropicClient.AnthropicClient, never, HttpClient.HttpClient> =>
    Layer.effect(
      AnthropicClient.AnthropicClient,
      AnthropicClient.make({
        apiKey,
        transformClient: (client) =>
          HttpClient.transformResponse(client, (response) =>
            Effect.provideService(response, FetchHttpClient.RequestInit, answerIdleLimit),
          ),
      }).pipe(Effect.map((client) => LlmClient.recordRequests(client))),
    )

  /**
   * Runs `self` with `record` called for each request its model calls send, answered or not; a
   * call outside it records nothing.
   */
  static readonly withRequestUsageRecorder =
    (record: (usage: LlmRequestUsage) => Effect.Effect<void>) =>
    <A, E, R>(self: Effect.Effect<A, E, R>): Effect.Effect<A, E, R> =>
      Effect.provideService(self, LlmRequestUsageRecorder, record)

  /**
   * Anthropic's client with the key of `ANTHROPIC_API_KEY`, read as it is built, over the
   * `HttpClient` in context, metered as `layerClientFromKey`.
   */
  static readonly layerClientFromConfig: Layer.Layer<
    AnthropicClient.AnthropicClient,
    Config.ConfigError,
    HttpClient.HttpClient
  > = anthropicApiKey.pipe(
    Effect.map((apiKey) => LlmClient.layerClientFromKey(apiKey)),
    Layer.unwrap,
  )

  /**
   * No answer came, yet the request may have reached the provider, which bills it: it was cut on its
   * way, or interrupted while it waited.
   */
  private static readonly isUnanswered = Predicate.or(
    (cause: Cause.Cause<AiError.AiError>) => Cause.hasInterrupts(cause),
    (cause: Cause.Cause<AiError.AiError>) =>
      Cause.findErrorOption(cause).pipe(Option.exists((error) => LlmCall.isTransportError(error))),
  )

  /**
   * `client`, each request of its `createMessage` handed as it ends to the
   * `LlmRequestUsageRecorder` read at its start, in the caller's fiber: answered with its usage, or
   * unanswered and known by what it sent. A failure the provider answered (a 4xx, a 529) is billed
   * by no one and recorded by none. Each member is named, so one a library upgrade adds fails tsc
   * here until it is recorded or forwarded.
   */
  private static readonly recordRequests = (
    client: AnthropicClient.Service,
  ): AnthropicClient.Service => ({
    client: client.client,
    streamRequest: client.streamRequest,
    createMessage: Effect.fnUntraced(function* ({ payload, params }) {
      const record = yield* LlmRequestUsageRecorder
      return yield* client.createMessage({ payload, params }).pipe(
        Effect.onExit((exit) =>
          Exit.match(exit, {
            onSuccess: ([message]) =>
              record({
                _tag: 'Answered',
                model: payload.model,
                usage: {
                  inputTokens: message.usage.input_tokens,
                  outputTokens: message.usage.output_tokens,
                  cacheReadTokens: message.usage.cache_read_input_tokens ?? 0,
                  cacheWriteTokens: message.usage.cache_creation_input_tokens ?? 0,
                },
                stopReason: message.stop_reason,
              }),
            onFailure: (cause) =>
              LlmClient.isUnanswered(cause)
                ? record({
                    _tag: 'Unanswered',
                    model: payload.model,
                    bytes: new TextEncoder().encode(JSON.stringify(payload)).byteLength,
                    maxTokens: payload.max_tokens,
                  })
                : Effect.void,
          }),
        ),
      )
    }),
    createMessageStream: () =>
      Effect.die('LlmClient.recordRequests records no request of a streamed message'),
  })
}
