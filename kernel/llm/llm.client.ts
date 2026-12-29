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
  Option,
  Predicate,
  type Redacted,
  Ref,
  Stream,
  Tuple,
} from 'effect'
import { AiError } from 'effect/ai'
import type { HttpClient } from 'effect/http'

import { AppEnv } from '@app-template/kernel/config'

import { LlmCall } from '#kernel/llm/llm-call'
import { type LlmRequestUsage, LlmRequestUsageRecorder } from '#kernel/llm/llm-request-usage'

/** What came of a streamed answer that began. */
interface StreamedAnswer {
  readonly started: Generated.BetaMessage
  /** Each block as it opened, with the text that came for it. */
  readonly content: ReadonlyArray<{
    readonly index: number
    readonly opened: Generated.BetaContentBlock
    readonly text: string
  }>
  readonly textBytes: number
  readonly end: Option.Option<Generated.BetaMessageDeltaEvent>
}

const measureBytes = (text: string) => new TextEncoder().encode(text).byteLength

/**
 * Adds `event` to the answer `received`, none before its `message_start`. Its end is the
 * `message_delta` that names a stop reason; the provider's `error` fails.
 */
const foldEvent = (
  received: Ref.Ref<Option.Option<StreamedAnswer>>,
  event: AnthropicClient.MessageStreamEvent,
) => {
  const change = (next: (answer: StreamedAnswer) => StreamedAnswer) =>
    Ref.update(received, Option.map(next))

  return Match.value(event).pipe(
    Match.discriminatorsExhaustive('type')({
      content_block_delta: ({ delta, index }) =>
        Match.value(delta).pipe(
          // Those left out belong to blocks no caller of the app reads.
          Match.discriminatorsExhaustive('type')({
            citations_delta: () => Effect.void,
            compaction_delta: () => Effect.void,
            input_json_delta: () => Effect.die('LlmClient folds no tool call'),
            signature_delta: () => Effect.void,
            text_delta: ({ text }) =>
              change((answer) => ({
                ...answer,
                content: Arr.map(answer.content, (block) =>
                  block.index === index ? { ...block, text: block.text + text } : block,
                ),
                textBytes: answer.textBytes + measureBytes(text),
              })),
            thinking_delta: () => Effect.void,
          }),
        ),
      content_block_start: ({ content_block, index }) =>
        change((answer) => ({
          ...answer,
          content: Arr.append(answer.content, { index, opened: content_block, text: '' }),
        })),
      content_block_stop: () => Effect.void,
      error: ({ error }) => Effect.fail({ message: `${error.type}: ${error.message}` }),
      message_delta: (end) =>
        end.delta.stop_reason === null
          ? Effect.void
          : change((answer) => ({ ...answer, end: Option.some(end) })),
      message_start: ({ message }) =>
        Ref.set(
          received,
          Option.some({ content: [], end: Option.none(), started: message, textBytes: 0 }),
        ),
      message_stop: () => Effect.void,
    }),
  )
}

/** The whole message, once `answer` ended. */
const buildMessage = ({
  content,
  end,
  started,
}: StreamedAnswer): Option.Option<Generated.BetaMessage> =>
  Option.map(end, ({ delta, usage }) => ({
    ...started,
    ...delta,
    content: Arr.map(content, ({ opened, text }) =>
      text === '' ? opened : { text, type: 'text' as const },
    ),
    usage: { ...started.usage, output_tokens: usage.output_tokens },
  }))

/** What a request to `model` used, by what came of its `answer`. */
const buildUsage = (
  model: string,
  { end, started, textBytes }: StreamedAnswer,
): LlmRequestUsage => {
  const prompt = {
    cacheReadTokens: started.usage.cache_read_input_tokens ?? 0,
    cacheWriteTokens: started.usage.cache_creation_input_tokens ?? 0,
    inputTokens: started.usage.input_tokens,
  }
  return Option.match(end, {
    onNone: () => ({ _tag: 'PartlyAnswered', model, textBytes, usage: prompt }),
    onSome: ({ delta, usage }) => ({
      _tag: 'Answered',
      model,
      stopReason: delta.stop_reason,
      usage: { ...prompt, outputTokens: usage.output_tokens },
    }),
  })
}

/**
 * A stream that failed once `answer` came of it: retryable while the answer had not begun, as an
 * overload the provider sends in the stream; never once it had, as a resend is billed again.
 */
const buildStreamError = (answer: Option.Option<StreamedAnswer>, description: string) =>
  AiError.make({
    method: 'createMessage',
    module: 'LlmClient',
    reason: Option.match(answer, {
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
 * A failure the provider answered (a 4xx, a 529) is billed by no one and has no usage, nor has a
 * request whose stream failed before its answer began. Each member is named, so one a library
 * upgrade adds fails tsc here until it is recorded or forwarded.
 */
const recordRequests = (client: AnthropicClient.Service): AnthropicClient.Service => ({
  client: client.client,
  createMessage: Effect.fnUntraced(function* ({ payload, params }) {
    const record = yield* LlmRequestUsageRecorder
    const received = yield* Ref.make(Option.none<StreamedAnswer>())

    return yield* Effect.gen(function* () {
      const [response, events] = yield* client.createMessageStream({ params, payload })
      const message = yield* events.pipe(
        Stream.runForEach((event) => foldEvent(received, event)),
        Effect.andThen(Ref.get(received)),
        Effect.flatMap((answer) =>
          Effect.fromOption(
            Option.flatMap(answer, (began) => buildMessage(began)),
            () => ({ message: 'the stream ended before the answer did' }),
          ),
        ),
        Effect.catch(({ message }) =>
          Effect.flatMap(Ref.get(received), (answer) =>
            Effect.fail(buildStreamError(answer, message)),
          ),
        ),
      )
      return Tuple.make(message, response)
    }).pipe(
      Effect.onExit((exit) =>
        Effect.flatMap(
          Ref.get(received),
          Option.match({
            onNone: () =>
              Exit.isFailure(exit) && isUnanswered(exit.cause)
                ? record({
                    _tag: 'Unanswered',
                    // @effect-diagnostics-next-line globalJson:off -- only its length is read
                    bytes: measureBytes(JSON.stringify({ ...payload, stream: true })),
                    maxTokens: payload.max_tokens,
                    model: payload.model,
                  })
                : Effect.void,
            onSome: (answer) => record(buildUsage(payload.model, answer)),
          }),
        ),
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
