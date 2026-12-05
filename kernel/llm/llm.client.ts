import { AnthropicClient } from '@effect/ai-anthropic'
import { type Config, Duration, Effect, Layer, type Redacted } from 'effect'
import { FetchHttpClient, HttpClient } from 'effect/http'

import { anthropicApiKey } from '@app-template/kernel/config'

// Bun's `fetch` cuts a request that receives nothing for 360 s, and an answer of 16 000 tokens
// arrives whole only at the end, so the idle limit is raised to 10 minutes, Anthropic SDK's own.
const answerIdleLimit: BunFetchRequestInit = { timeout: Duration.toMillis(Duration.minutes(10)) }

/** Anthropic's client with `apiKey`, over the `HttpClient` in context. */
export const layerAnthropicClient = (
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
 * Anthropic's client with the key of `ANTHROPIC_API_KEY`, over the `HttpClient` in context, for a
 * Lambda's init, which reads the key there.
 */
export const AnthropicClientFromConfig: Layer.Layer<
  AnthropicClient.AnthropicClient,
  Config.ConfigError,
  HttpClient.HttpClient
> = anthropicApiKey.pipe(
  Effect.map((apiKey) => layerAnthropicClient(apiKey)),
  Layer.unwrap,
)
