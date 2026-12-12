import { assert, describe, it } from '@effect/vitest'
import { assertEquals } from '@effect/vitest/utils'
import { Array as Arr, Clock, Duration, Effect, Fiber, Ref } from 'effect'
import { AiError, type Response } from 'effect/ai'
import { TestClock } from 'effect/testing'

import { LlmCall } from '#kernel/llm/llm-call'

type Reply = Effect.Effect<{ readonly finishReason: Response.FinishReason }, AiError.AiError>

const failWith = (reason: AiError.AiErrorReason): Reply =>
  Effect.fail(new AiError.AiError({ module: 'Test', method: 'ask', reason }))

const overloaded = failWith(new AiError.InternalProviderError({ description: 'Overloaded' }))

const limitedFor = (seconds: number) =>
  failWith(new AiError.RateLimitError({ retryAfter: Duration.seconds(seconds) }))

const unauthorised = failWith(new AiError.AuthenticationError({ kind: 'InvalidKey' }))

const finishedFor = (finishReason: Response.FinishReason): Reply => Effect.succeed({ finishReason })

const finished = finishedFor('stop')

/** `LlmCall.ask` over a request whose n-th call replies `replies[n]`; its outcome and each call's time. */
const askScripted = Effect.fnUntraced(function* (replies: ReadonlyArray<Reply>) {
  const sentAt = Ref.makeUnsafe<ReadonlyArray<number>>([])
  const request = Clock.currentTimeMillis.pipe(
    Effect.flatMap((at) => Ref.modify(sentAt, (all) => [all.length, Arr.append(all, at)])),
    Effect.flatMap((call) => replies[call] ?? Effect.die(`a call past the script, ${call}`)),
  )
  const asking = yield* LlmCall.ask(request).pipe(
    Effect.as('answered'),
    Effect.catchTag('LlmError', ({ message }) => Effect.succeed(message)),
    Effect.forkChild,
  )

  yield* TestClock.adjust('2 minutes')

  return { outcome: yield* Fiber.join(asking), sentAt: yield* Ref.get(sentAt) }
})

describe('LlmCall.ask', () => {
  it.effect.each<{
    name: string
    replies: ReadonlyArray<Reply>
    sentAt: ReadonlyArray<number>
    ends: string
  }>([
    {
      name: 'a retryable failure is asked again a second later',
      replies: [overloaded, finished],
      sentAt: [0, 1_000],
      ends: 'answered',
    },
    {
      name: 'a retryAfter longer than the backoff is waited out',
      replies: [limitedFor(5), finished],
      sentAt: [0, 5_000],
      ends: 'answered',
    },
    {
      name: 'a retryAfter past 30 s is not asked again',
      replies: [limitedFor(31)],
      sentAt: [0],
      ends: 'Rate limit',
    },
    {
      name: 'a failure the provider marks unretryable is not asked again',
      replies: [unauthorised],
      sentAt: [0],
      ends: 'InvalidKey',
    },
    {
      name: 'a third failure ends the call',
      replies: [overloaded, overloaded, overloaded],
      sentAt: [0, 1_000, 3_000],
      ends: 'Overloaded',
    },
    {
      name: 'an unfinished answer is not asked again',
      replies: [finishedFor('length')],
      sentAt: [0],
      ends: 'finish reason length',
    },
  ])('$name, ending with "$ends"', ({ replies, ...expected }) =>
    Effect.gen(function* () {
      const { outcome, sentAt } = yield* askScripted(replies)

      assertEquals(sentAt, expected.sentAt)
      assert.include(outcome, expected.ends)
    }),
  )
})
