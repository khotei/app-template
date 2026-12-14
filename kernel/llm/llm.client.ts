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

import { LlmAttempts } from '#kernel/llm/llm-attempts'
import { LlmCall } from '#kernel/llm/llm-call'

// WORKAROUND(no issue): Bun's `fetch` cuts a request that receives nothing for 360 s, and an answer
// of 16 000 tokens arrives whole only at the end, so the idle limit is raised to 10 minutes,
// Anthropic SDK's own; it goes when the answer streams.
const answerIdleLimit: BunFetchRequestInit = { timeout: Duration.toMillis(Duration.minutes(10)) }

/** Anthropic's client: a layer per source of its key, and a wrap that reports its attempts. */
export class LlmClient {
  /** Anthropic's client with `apiKey`, over the `HttpClient` in context. */
  static readonly layerClientFromKey = (
    apiKey: Redacted.Redacted,
  ): Layer.Layer<AnthropicClient.AnthropicClient, never, HttpClient.HttpClient> =>
    AnthropicClient.layer({
      apiKey,
      transformClient: (client) =>
        HttpClient.transformResponse(client, (response) =>
          Effect.provideService(response, FetchHttpClient.RequestInit, answerIdleLimit),
        ),
    })

  /**
   * Anthropic's client with the key of `ANTHROPIC_API_KEY`, read as it is built, over the
   * `HttpClient` in context.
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
   * The Anthropic client below, each attempt of its `createMessage` reported to `LlmAttempts` as it
   * ends, in the caller's fiber: answered, or unanswered and priced from what it sent. A failure
   * the provider answered (a 4xx, a 529) is billed by no one and reported by none.
   */
  static readonly layerClientMetered: Layer.Layer<
    AnthropicClient.AnthropicClient,
    never,
    AnthropicClient.AnthropicClient | LlmAttempts
  > = Layer.effect(
    AnthropicClient.AnthropicClient,
    Effect.gen(function* () {
      const client = yield* AnthropicClient.AnthropicClient
      const attempts = yield* LlmAttempts

      const createMessage: AnthropicClient.Service['createMessage'] = ({ payload, params }) =>
        client.createMessage({ payload, params }).pipe(
          Effect.onExit((exit) =>
            Exit.match(exit, {
              onSuccess: ([message]) =>
                attempts.report({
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
                  ? attempts.report({
                      _tag: 'Unanswered',
                      model: payload.model,
                      bytes: new TextEncoder().encode(JSON.stringify(payload)).byteLength,
                      maxTokens: payload.max_tokens,
                    })
                  : Effect.void,
            }),
          ),
        )

      return AnthropicClient.AnthropicClient.of({
        ...client,
        createMessage,
        createMessageStream: () =>
          Effect.die('LlmClient.layerClientMetered reports no attempt of a streamed message'),
      })
    }),
  )
}
