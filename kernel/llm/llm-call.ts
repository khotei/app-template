import { Duration, Effect, Match, Predicate, Schedule } from 'effect'
import type { AiError, Response } from 'effect/ai'

import { LlmError } from '#kernel/llm/llm.model'

/** This app's policy for a call to a language model: its retries, its errors, its finish. */
export class LlmCall {
  /** Whether an answer that ended for each reason is finished: a normal stop alone is. */
  private static readonly finishes = {
    'content-filter': false,
    error: false,
    length: false,
    other: false,
    pause: false,
    stop: true,
    'tool-calls': false,
    unknown: false,
  } as const satisfies Record<Response.FinishReason, boolean>

  private static readonly isFinished = ({
    finishReason,
  }: {
    readonly finishReason: Response.FinishReason
  }) => LlmCall.finishes[finishReason]

  private static readonly toUnfinishedError = ({
    finishReason,
  }: {
    readonly finishReason: Response.FinishReason
  }) => new LlmError({ message: `the model stopped with finish reason ${finishReason}` })

  private static readonly toLlmError = ({ message }: AiError.AiError) => new LlmError({ message })

  private static readonly getRetryAfter = ({ retryAfter }: AiError.AiError) =>
    retryAfter ?? Duration.zero

  /** A `retryAfter` over 30 s, such as a daily token limit's, would outlast the handling. */
  private static readonly isRetryableSoon = (error: AiError.AiError) =>
    error.isRetryable &&
    Duration.isLessThanOrEqualTo(LlmCall.getRetryAfter(error), Duration.seconds(30))

  /**
   * A request cut on its way, a timeout among them, may have reached the provider, which bills it
   * whether or not an answer comes back, so a resend may be billed twice.
   */
  static readonly isTransportError = ({ reason }: AiError.AiError) =>
    Match.valueTags(reason, {
      AuthenticationError: () => false,
      ContentPolicyError: () => false,
      InternalProviderError: () => false,
      InvalidOutputError: () => false,
      InvalidRequestError: () => false,
      InvalidResponseError: () => false,
      InvalidToolResultError: () => false,
      InvalidUserInputError: () => false,
      NetworkError: ({ reason }) =>
        ({ EncodeError: false, InvalidUrlError: false, TransportError: true })[reason],
      QuotaExhaustedError: () => false,
      RateLimitError: () => false,
      StructuredOutputError: () => false,
      ToolConfigurationError: () => false,
      ToolNotFoundError: () => false,
      ToolParameterValidationError: () => false,
      ToolResultEncodingError: () => false,
      ToolkitRequiredError: () => false,
      UnknownError: () => false,
      UnsupportedSchemaError: () => false,
    })

  private static readonly isWorthRetrying = Predicate.and(
    (error: AiError.AiError) => LlmCall.isRetryableSoon(error),
    (error: AiError.AiError) => !LlmCall.isTransportError(error),
  )

  /** 1, 2 … s apart, each wait at least the provider's `retryAfter`. */
  private static readonly retrySchedule = Schedule.exponential('1 second').pipe(
    Schedule.setInputType<AiError.AiError>(),
    Schedule.modifyDelay(({ input, duration }) =>
      Effect.succeed(Duration.max(duration, LlmCall.getRetryAfter(input))),
    ),
  )

  /**
   * `request` asked again, at most twice, while the provider marks its failure retryable, soon
   * enough and not cut on its way; then its answer or its last failure.
   */
  static readonly retry = <A, R>(
    request: Effect.Effect<A, AiError.AiError, R>,
  ): Effect.Effect<A, AiError.AiError, R> =>
    request.pipe(
      Effect.retry({
        schedule: LlmCall.retrySchedule,
        times: 2,
        while: (error) => LlmCall.isWorthRetrying(error),
      }),
    )

  /** `request`'s failure as the one `LlmError` a caller names, its message kept for operators. */
  static readonly failAsLlmError = <A, R>(
    request: Effect.Effect<A, AiError.AiError, R>,
  ): Effect.Effect<A, LlmError, R> =>
    request.pipe(Effect.mapError((error) => LlmCall.toLlmError(error)))

  /** `answer` failed as an `LlmError` when the language model did not finish it. */
  static readonly ensureFinished = <
    A extends { readonly finishReason: Response.FinishReason },
    E,
    R,
  >(
    answer: Effect.Effect<A, E, R>,
  ): Effect.Effect<A, E | LlmError, R> =>
    answer.pipe(
      Effect.filterOrFail(
        (answer) => LlmCall.isFinished(answer),
        (answer) => LlmCall.toUnfinishedError(answer),
      ),
    )

  /**
   * The app's default policy for a call, its pieces in their one order tsc admits: `request`
   * retried, its failure an `LlmError`, then its answer ensured finished. Checked after the
   * retries, an unfinished answer is not asked again: resent with the same prompt and limits, it
   * would most likely end the same way.
   */
  static readonly ask = <A extends { readonly finishReason: Response.FinishReason }, R>(
    request: Effect.Effect<A, AiError.AiError, R>,
  ): Effect.Effect<A, LlmError, R> =>
    request.pipe(LlmCall.retry, LlmCall.failAsLlmError, LlmCall.ensureFinished)
}
