import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, Effect, Layer, Ref } from 'effect'

import { owner } from '@app-template/application/chat/testing'
import {
  LlmCaller,
  LlmUsage,
  type LlmUsageCreate,
  LlmUsageId,
  LlmUsageService,
} from '@app-template/application/usage'
import { type LlmAttempt, LlmAttempts } from '@app-template/kernel/llm'
import { epoch } from '@app-template/packages/testing'

import { LlmAttemptsLayer } from '#worker/usage/llm-attempts.layer'

/** What the usage service answers a `create`, which the join does not read. */
const created = new LlmUsage({
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-000000000050'),
  userId: owner,
  purpose: 'reply',
  model: 'claude-sonnet-5-5',
  outcome: 'end_turn',
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costNanousd: 0,
  costEstimated: false,
  createdAt: epoch,
})

/** `LlmAttemptsLayer` over a usage service whose `create` appends each attempt to `creates`. */
const llmAttemptsOver = (creates: Ref.Ref<ReadonlyArray<LlmUsageCreate>>) =>
  LlmAttemptsLayer.pipe(
    Layer.provide(
      Layer.mock(LlmUsageService, {
        create: (attempt) =>
          Ref.update(creates, (all) => Arr.append(all, attempt)).pipe(Effect.as(created)),
      }),
    ),
  )

const report = Effect.fnUntraced(function* (attempt: LlmAttempt) {
  const attempts = yield* LlmAttempts
  return yield* attempts.report(attempt)
})

const answered = {
  _tag: 'Answered',
  model: 'claude-sonnet-5-5',
  usage: { inputTokens: 10, outputTokens: 5, cacheReadTokens: 100, cacheWriteTokens: 20 },
  stopReason: 'end_turn',
} satisfies LlmAttempt

describe('LlmAttemptsLayer', () => {
  it.effect.each<{
    name: string
    attempt: LlmAttempt
    purpose: LlmCaller['Service']['purpose']
    expected: LlmUsageCreate
  }>([
    {
      name: 'an answered attempt with its outcome and counts',
      attempt: answered,
      purpose: 'reply',
      expected: {
        _tag: 'Answered',
        userId: owner,
        purpose: 'reply',
        model: 'claude-sonnet-5-5',
        outcome: 'end_turn',
        inputTokens: 10,
        outputTokens: 5,
        cacheReadTokens: 100,
        cacheWriteTokens: 20,
      },
    },
    {
      name: 'an unanswered attempt with its bytes and max_tokens',
      attempt: { _tag: 'Unanswered', model: 'claude-haiku-5-5', bytes: 40, maxTokens: 8 },
      purpose: 'title',
      expected: {
        _tag: 'Unanswered',
        userId: owner,
        purpose: 'title',
        model: 'claude-haiku-5-5',
        bytes: 40,
        maxTokens: 8,
      },
    },
  ])(
    'report hands the usage service $name, billed to the user and the purpose its LlmCaller names',
    ({ attempt, purpose, expected }) => {
      const creates = Ref.makeUnsafe<ReadonlyArray<LlmUsageCreate>>([])
      return Effect.gen(function* () {
        yield* report(attempt).pipe(Effect.provideService(LlmCaller, { userId: owner, purpose }))

        assert.deepStrictEqual(yield* Ref.get(creates), [expected])
      }).pipe(Effect.provide(llmAttemptsOver(creates)))
    },
  )

  it.effect(
    'report of an attempt with no LlmCaller provided dies with NoSuchElementError naming its model, recording nothing',
    () => {
      const creates = Ref.makeUnsafe<ReadonlyArray<LlmUsageCreate>>([])
      return Effect.gen(function* () {
        const defect = yield* report(answered).pipe(
          Effect.catchDefect((defect) => Effect.succeed(defect)),
        )

        assert.instanceOf(defect, Cause.NoSuchElementError)
        assert.strictEqual(
          defect.message,
          'no LlmCaller provided around an attempt of claude-sonnet-5-5',
        )
        assert.deepStrictEqual(yield* Ref.get(creates), [])
      }).pipe(Effect.provide(llmAttemptsOver(creates)))
    },
  )

  it.effect(
    'report of an answer with no stop reason dies naming its model, recording nothing',
    () => {
      const creates = Ref.makeUnsafe<ReadonlyArray<LlmUsageCreate>>([])
      return Effect.gen(function* () {
        const defect = yield* report({ ...answered, stopReason: null }).pipe(
          Effect.provideService(LlmCaller, { userId: owner, purpose: 'reply' }),
          Effect.catchDefect((defect) => Effect.succeed(defect)),
        )

        assert.include(String(defect), 'an attempt of claude-sonnet-5-5 a usage cannot hold')
        assert.deepStrictEqual(yield* Ref.get(creates), [])
      }).pipe(Effect.provide(llmAttemptsOver(creates)))
    },
  )
})
