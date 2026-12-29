import type { Generated } from '@effect/ai-anthropic'
import { Array as Arr, Effect, Layer, Redacted, Schema, Stream } from 'effect'
import { HttpClient, HttpClientResponse } from 'effect/http'

import { LlmClient } from '#kernel/llm/llm.client'

/** A fixture: one event of Anthropic's stream, as its body holds it. */
export const buildAnthropicEvent = <E extends { readonly type: string }>(data: E) =>
  `event: ${data.type}\ndata: ${JSON.stringify(data)}\n\n`

/**
 * A fixture: the events of Anthropic's answer of one text block, its text `texts` joined, for 130
 * tokens in and 5 out: the one that begins it, one per text, and those that end it.
 */
export const buildAnthropicEvents = (
  texts: ReadonlyArray<string>,
  stopReason: Generated.BetaStopReason | null = 'end_turn',
) => ({
  end: [
    buildAnthropicEvent({ index: 0, type: 'content_block_stop' }),
    buildAnthropicEvent({
      delta: { stop_reason: stopReason, stop_sequence: null },
      type: 'message_delta',
      usage: { output_tokens: 5 },
    }),
    buildAnthropicEvent({ type: 'message_stop' }),
  ],
  start: buildAnthropicEvent({
    message: {
      content: [],
      id: 'msg_test',
      model: 'claude-sonnet-5-5',
      role: 'assistant',
      stop_reason: null,
      stop_sequence: null,
      type: 'message',
      usage: {
        cache_creation: null,
        cache_creation_input_tokens: 20,
        cache_read_input_tokens: 100,
        input_tokens: 10,
        output_tokens: 1,
        service_tier: null,
      },
    },
    type: 'message_start',
  }),
  texts: [
    buildAnthropicEvent({
      content_block: { text: '', type: 'text' },
      index: 0,
      type: 'content_block_start',
    }),
    ...Arr.map(texts, (text) =>
      buildAnthropicEvent({
        delta: { text, type: 'text_delta' },
        index: 0,
        type: 'content_block_delta',
      }),
    ),
  ],
})

/**
 * A stub of Anthropic's streamed response: each of `events` in a chunk of its own, sent once the one
 * before it was read, then `end`: closed, unless the case breaks it or holds it open.
 */
export const buildAnthropicStream = (
  events: ReadonlyArray<string>,
  end: Stream.Stream<never, Error> = Stream.empty,
) =>
  new Response(
    Stream.fromIterable(events).pipe(
      Stream.rechunk(1),
      Stream.concat(end),
      Stream.encodeText,
      Stream.toReadableStream({ strategy: { highWaterMark: 0 } }),
    ),
    { headers: { 'content-type': 'text/event-stream' } },
  )

/** A fixture: Anthropic's answer of one text block, `text`, for 130 tokens in and 5 out. */
export const buildAnthropicAnswer = (
  text: string,
  stopReason: Generated.BetaStopReason | null = 'end_turn',
) => {
  const { end, start, texts } = buildAnthropicEvents([text], stopReason)
  return new Response(Arr.join([start, ...texts, ...end], ''), {
    headers: { 'content-type': 'text/event-stream' },
  })
}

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
