import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, Clock, Duration, Effect, Fiber, Ref } from 'effect'
import { AiError, type Response } from 'effect/ai'
import { TestClock } from 'effect/testing'

import { LlmError } from '#kernel/llm/llm.model'
import { LlmCall } from '#kernel/llm/llm-call'

type Reply = Effect.Effect<{ readonly finishReason: Response.FinishReason }, AiError.AiError>

const failWith = (reason: AiError.AiErrorReason): Reply =>
  Effect.fail(new AiError.AiError({ module: 'Test', method: 'ask', reason }))

const overloaded = failWith(new AiError.InternalProviderError({ description: 'Overloaded' }))

const limitedFor = (seconds: number) =>
  failWith(new AiError.RateLimitError({ retryAfter: Duration.seconds(seconds) }))

const unauthorised = failWith(new AiError.AuthenticationError({ kind: 'InvalidKey' }))

const cut = failWith(
  new AiError.NetworkError({
    reason: 'TransportError',
    method: 'POST',
    url: 'https://api.anthropic.com/v1/messages',
    description: 'The operation timed out.',
  }),
)

const finishedFor = (finishReason: Response.FinishReason): Reply => Effect.succeed({ finishReason })

const finished = finishedFor('stop')

/** `LlmCall.ask` over a request whose n-th call replies `replies[n]`; its answer and each call's time. */
const askScripted = Effect.fnUntraced(function* (replies: ReadonlyArray<Reply>) {
  const sentAt = Ref.makeUnsafe<ReadonlyArray<number>>([])
  const request = Clock.currentTimeMillis.pipe(
    Effect.flatMap((at) => Ref.modify(sentAt, (all) => [all.length, Arr.append(all, at)])),
    Effect.flatMap((call) => replies[call] ?? Effect.die(`a call past the script, ${call}`)),
  )
  const asking = yield* LlmCall.ask(request).pipe(Effect.forkChild)

  yield* TestClock.adjust('2 minutes')

  return { answer: Fiber.join(asking), sentAt: yield* Ref.get(sentAt) }
})

describe('LlmCall.ask', () => {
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
      replies: [limitedFor(5), finished],
      sentAt: [0, 5_000],
    },
  ])('$name, then answered', ({ replies, ...expected }) =>
    Effect.gen(function* () {
      const { answer, sentAt } = yield* askScripted(replies)

      yield* answer
      assertEquals(sentAt, expected.sentAt)
    }),
  )

  it.effect.each<{
    name: string
    replies: ReadonlyArray<Reply>
    sentAt: ReadonlyArray<number>
    message: string
  }>([
    {
      name: 'a retryAfter past 30 s is not asked again',
      replies: [limitedFor(31)],
      sentAt: [0],
      message: 'Test.ask: Rate limit exceeded. Retry after 31s',
    },
    {
      name: 'a failure the provider marks unretryable is not asked again',
      replies: [unauthorised],
      sentAt: [0],
      message: 'Test.ask: InvalidKey: Verify your API key is correct',
    },
    {
      name: 'a transport error, which the provider may have billed, is not asked again',
      replies: [cut],
      sentAt: [0],
      message:
        'Test.ask: TransportError: The operation timed out. (POST https://api.anthropic.com/v1/messages)\n\nCheck your network connection and verify that the requested URL is accessible.',
    },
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
      const { answer, sentAt } = yield* askScripted(replies)

      const error = yield* answer.pipe(Effect.flip)
      assertEquals(sentAt, expected.sentAt)
      assert.instanceOf(error, LlmError)
      assert.strictEqual(error.message, expected.message)
    }),
  )
})
