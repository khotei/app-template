import type { Generated } from '@effect/ai-anthropic'
import { Effect, Layer, Redacted, Schema } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'

import { LlmClient } from '#kernel/llm/llm.client'

/** A fixture: Anthropic's answer of one text block, `text`, for 130 tokens in and 5 out. */
export const buildAnthropicAnswer = (
  text: string,
  stopReason: Generated.BetaStopReason | null = 'end_turn',
) =>
  Response.json({
    content: [{ text, type: 'text' }],
    id: 'msg_test',
    model: 'claude-sonnet-5-5',
    role: 'assistant',
    stop_reason: stopReason,
    stop_sequence: null,
    type: 'message',
    usage: {
      cache_creation: null,
      cache_creation_input_tokens: 20,
      cache_read_input_tokens: 100,
      input_tokens: 10,
      output_tokens: 5,
      service_tier: null,
    },
  })

/** A fixture: Anthropic's refusal of a request, which no caller sends again. */
export const buildAnthropicRefusal = () =>
  Response.json(
    {
      error: { message: 'the request is refused', type: 'invalid_request_error' },
      request_id: null,
      type: 'error',
    },
    { status: 400 },
  )

const decodeAsked = Schema.decodeUnknownEffect(
  Schema.fromJsonString(Schema.Struct({ model: Schema.String })),
)

/**
 * A stub of Anthropic's API under the app's own metered client: it responds to each request by
 * `respond`, given the language model the request asks.
 */
export const layerAnthropicTest = (respond: (model: string) => Effect.Effect<Response>) =>
  LlmClient.layerClientFromKey(Redacted.make('sk-test-key')).pipe(
    Layer.provide(
      Layer.succeed(
        HttpClient.HttpClient,
        HttpClient.make((request) =>
          (request.body._tag === 'Uint8Array'
            ? decodeAsked(new TextDecoder().decode(request.body.body)).pipe(Effect.orDie)
            : Effect.die(`a request body of ${request.body._tag}`)
          ).pipe(
            Effect.flatMap(({ model }) => respond(model)),
            Effect.map((response) => HttpClientResponse.fromWeb(request, response)),
          ),
        ),
      ),
    ),
  )
