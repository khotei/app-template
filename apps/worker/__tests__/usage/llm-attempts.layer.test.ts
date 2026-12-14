import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Cause, DateTime, Effect, Layer, Ref, Struct, type Types } from 'effect'

import { owner } from '@app-template/application/chat/testing'
import { LlmCaller } from '@app-template/application/usage'
import { type LlmUsageColumns, LlmUsageRepository } from '@app-template/kernel/data'
import { type LlmAttempt, LlmAttempts } from '@app-template/kernel/llm'
import { epoch } from '@app-template/packages/testing'

import { LlmAttemptsLayer } from '#worker/usage/llm-attempts.layer'

/** `LlmAttemptsLayer` over a repository whose `insert` appends each row to `inserts`. */
const llmAttemptsOver = (inserts: Ref.Ref<ReadonlyArray<LlmUsageColumns>>) =>
  LlmAttemptsLayer.pipe(
    Layer.provide(
      Layer.mock(LlmUsageRepository, {
        insert: (usage) => Ref.update(inserts, (all) => Arr.append(all, usage)),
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
    row: Types.Simplify<Omit<LlmUsageColumns, 'id' | 'userId' | 'purpose' | 'createdAt'>>
  }>([
    {
      name: 'an answered attempt as its outcome at its exact cost',
      attempt: answered,
      purpose: 'reply',
      row: {
        model: 'claude-sonnet-5-5',
        outcome: 'end_turn',
        inputTokens: 10,
        outputTokens: 5,
        cacheReadTokens: 100,
        cacheWriteTokens: 20,
        costNanousd: 130_000,
        costEstimated: false,
      },
    },
    {
      name: 'an unanswered attempt as an estimated timeout',
      attempt: { _tag: 'Unanswered', model: 'claude-haiku-5-5', bytes: 40, maxTokens: 8 },
      purpose: 'title',
      row: {
        model: 'claude-haiku-5-5',
        outcome: 'timeout',
        inputTokens: 0,
        outputTokens: 0,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        costNanousd: 8_000,
        costEstimated: true,
      },
    },
  ])(
    'report records $name, billed to the user and the purpose its LlmCaller names',
    ({ attempt, purpose, row }) => {
      const inserts = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        yield* report(attempt).pipe(Effect.provideService(LlmCaller, { userId: owner, purpose }))

        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(inserts), (usage) => Struct.omit(usage, ['id'])),
          [{ userId: owner, purpose, ...row, createdAt: DateTime.toDateUtc(epoch) }],
        )
      }).pipe(Effect.provide(llmAttemptsOver(inserts)))
    },
  )

  it.effect(
    'report of an attempt with no LlmCaller provided dies with NoSuchElementError naming its model, recording nothing',
    () => {
      const inserts = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        const defect = yield* report(answered).pipe(
          Effect.catchDefect((defect) => Effect.succeed(defect)),
        )

        assert.instanceOf(defect, Cause.NoSuchElementError)
        assert.strictEqual(
          defect.message,
          'no LlmCaller provided around an attempt of claude-sonnet-5-5',
        )
        assert.deepStrictEqual(yield* Ref.get(inserts), [])
      }).pipe(Effect.provide(llmAttemptsOver(inserts)))
    },
  )

  it.effect(
    'report of an answer with no stop reason dies naming its model, recording nothing',
    () => {
      const inserts = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        const defect = yield* report({ ...answered, stopReason: null }).pipe(
          Effect.provideService(LlmCaller, { userId: owner, purpose: 'reply' }),
          Effect.catchDefect((defect) => Effect.succeed(defect)),
        )

        assert.include(String(defect), 'an attempt of claude-sonnet-5-5 a usage cannot hold')
        assert.deepStrictEqual(yield* Ref.get(inserts), [])
      }).pipe(Effect.provide(llmAttemptsOver(inserts)))
    },
  )
})
