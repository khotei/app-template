import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, Clock, Duration, Effect, Fiber, Ref } from 'effect'
import { AiError, type Response } from 'effect/ai'
import { TestClock } from 'effect/testing'

import { LlmError } from '#kernel/llm/llm.model'
import { LlmCall } from '#kernel/llm/llm-call'

type Answer = { readonly finishReason: Response.FinishReason }

type Reply = Effect.Effect<Answer, AiError.AiError>

const errorOf = (reason: AiError.AiErrorReason) =>
  new AiError.AiError({ module: 'Test', method: 'ask', reason })

const overloadedError = errorOf(new AiError.InternalProviderError({ description: 'Overloaded' }))

const overloaded: Reply = Effect.fail(overloadedError)

const limitedError = (retryAfter: Duration.Duration) =>
  errorOf(new AiError.RateLimitError({ retryAfter }))

const unauthorisedError = errorOf(new AiError.AuthenticationError({ kind: 'InvalidKey' }))

const cutError = errorOf(
  new AiError.NetworkError({
    reason: 'TransportError',
    method: 'POST',
    url: 'https://api.anthropic.com/v1/messages',
    description: 'The operation timed out.',
  }),
)

const finishedFor = (finishReason: Response.FinishReason): Reply => Effect.succeed({ finishReason })

const finished = finishedFor('stop')

/**
 * `piece` over a request whose n-th call replies `replies[n]`, the clock moved past every wait;
 * its answer and each call's time.
 */
const sendScripted = Effect.fnUntraced(function* <E>(
  replies: ReadonlyArray<Reply>,
  piece: (request: Reply) => Effect.Effect<Answer, E>,
) {
  const sentAt = Ref.makeUnsafe<ReadonlyArray<number>>([])
  const request = Clock.currentTimeMillis.pipe(
    Effect.flatMap((at) => Ref.modify(sentAt, (all) => [all.length, Arr.append(all, at)])),
    Effect.flatMap((call) => replies[call] ?? Effect.die(`a call past the script, ${call}`)),
  )
  const sending = yield* piece(request).pipe(Effect.forkChild)

  yield* TestClock.adjust('2 minutes')

  return { answer: Fiber.join(sending), sentAt: yield* Ref.get(sentAt) }
})

describe('LlmCall.retry', () => {
  it.effect.each<{
    name: string
    replies: ReadonlyArray<Reply>
    sentAt: ReadonlyArray<number>
  }>([
    {
      name: 'a retryable failure is asked again a second later',
      replies: [overloaded, finished],
      sentAt: [0, 1_000],
    },
    {
      name: 'a retryAfter longer than the backoff is waited out',
      replies: [Effect.fail(limitedError(Duration.seconds(5))), finished],
      sentAt: [0, 5_000],
    },
    {
      name: 'a retryAfter of 30 s, the longest waited, is waited out',
      replies: [Effect.fail(limitedError(Duration.seconds(30))), finished],
      sentAt: [0, 30_000],
    },
  ])('$name, then answered', ({ replies, ...expected }) =>
    Effect.gen(function* () {
      const { answer, sentAt } = yield* sendScripted(replies, (request) => LlmCall.retry(request))

      yield* answer
      assertEquals(sentAt, expected.sentAt)
    }),
  )

  it.effect.each<{
    name: string
    error: AiError.AiError
    replies: ReadonlyArray<Reply>
    sentAt: ReadonlyArray<number>
  }>([
    {
      name: 'a retryAfter past 30 s, of 30.001 s, is not asked again',
      error: limitedError(Duration.millis(30_001)),
      replies: [],
      sentAt: [0],
    },
    {
      name: 'a failure the provider marks unretryable is not asked again',
      error: unauthorisedError,
      replies: [],
      sentAt: [0],
    },
    {
      name: 'a transport error, which the provider may have billed, is not asked again',
      error: cutError,
      replies: [],
      sentAt: [0],
    },
    {
      name: 'a third failure ends the call',
      error: overloadedError,
      replies: [overloaded, overloaded],
      sentAt: [0, 1_000, 3_000],
    },
  ])('$name, failing with its AiError', ({ error, replies, ...expected }) =>
    Effect.gen(function* () {
      const { answer, sentAt } = yield* sendScripted([...replies, Effect.fail(error)], (request) =>
        LlmCall.retry(request),
      )

      const failure = yield* answer.pipe(Effect.flip)
      assertEquals(sentAt, expected.sentAt)
      assert.strictEqual(failure, error)
    }),
  )
})

describe('LlmCall.failAsLlmError', () => {
  it.effect("an AiError fails as an LlmError of the AiError's message", () =>
    Effect.gen(function* () {
      const error = yield* LlmCall.failAsLlmError(Effect.fail(unauthorisedError)).pipe(Effect.flip)

      assert.instanceOf(error, LlmError)
      assert.strictEqual(error.message, 'Test.ask: InvalidKey: Verify your API key is correct')
    }),
  )
})

describe('LlmCall.ensureFinished', () => {
  it.effect('an answer the language model finished passes as it is', () =>
    Effect.gen(function* () {
      const answer = yield* LlmCall.ensureFinished(
        Effect.succeed({ finishReason: 'stop' as const }),
      )

      assertEquals(answer, { finishReason: 'stop' })
    }),
  )

  it.effect('an unfinished answer fails as an LlmError naming its finish reason', () =>
    Effect.gen(function* () {
      const error = yield* LlmCall.ensureFinished(finishedFor('length')).pipe(Effect.flip)

      assert.instanceOf(error, LlmError)
      assert.strictEqual(error.message, 'the model stopped with finish reason length')
    }),
  )
})

describe('LlmCall.ask', () => {
  it.effect('a retryable failure is asked again, then answered', () =>
    Effect.gen(function* () {
      const { answer, sentAt } = yield* sendScripted([overloaded, finished], (request) =>
        LlmCall.ask(request),
      )

      yield* answer
      assertEquals(sentAt, [0, 1_000])
    }),
  )

  it.effect.each<{
    name: string
    replies: ReadonlyArray<Reply>
    sentAt: ReadonlyArray<number>
    message: string
  }>([
    {
      name: 'a third failure ends the call',
      replies: [overloaded, overloaded, overloaded],
      sentAt: [0, 1_000, 3_000],
      message: 'Test.ask: Internal provider error: Overloaded',
    },
    {
      name: 'an unfinished answer is not asked again',
      replies: [finishedFor('length')],
      sentAt: [0],
      message: 'the model stopped with finish reason length',
    },
  ])('$name, failing with LlmError', ({ replies, ...expected }) =>
    Effect.gen(function* () {
      const { answer, sentAt } = yield* sendScripted(replies, (request) => LlmCall.ask(request))

      const error = yield* answer.pipe(Effect.flip)
      assertEquals(sentAt, expected.sentAt)
      assert.instanceOf(error, LlmError)
      assert.strictEqual(error.message, expected.message)
    }),
  )
})
