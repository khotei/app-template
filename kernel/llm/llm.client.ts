import { AnthropicClient } from '@effect/ai-anthropic'
import { type Config, Duration, Effect, Layer, type Redacted } from 'effect'
import { FetchHttpClient, HttpClient } from 'effect/http'

import { anthropicApiKey } from '@app-template/kernel/config'

// WORKAROUND(no issue): Bun's `fetch` cuts a request that receives nothing for 360 s, and an answer
// of 16 000 tokens arrives whole only at the end, so the idle limit is raised to 10 minutes,
// Anthropic SDK's own; it goes when the answer streams.
const answerIdleLimit: BunFetchRequestInit = { timeout: Duration.toMillis(Duration.minutes(10)) }

/** Anthropic's client, a layer per source of its key. */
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
}
