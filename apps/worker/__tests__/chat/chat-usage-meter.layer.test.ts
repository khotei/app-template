import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Ref, Struct } from 'effect'

import { type ChatUsageCaller, ChatUsageMeter } from '@app-template/application/chat'
import { owner } from '@app-template/application/chat/testing'
import { LlmUsageService } from '@app-template/application/usage'
import { UserId } from '@app-template/application/user'
import { type LlmUsageColumns, LlmUsageRepository } from '@app-template/kernel/data'
import { type LlmRequestUsage, LlmRequestUsageRecorder } from '@app-template/kernel/llm'

import { ChatUsageMeterLayer } from '#worker/chat/chat-usage-meter.layer'

const stranger = UserId.make('0192d4e0-7b3a-7c00-8000-000000000011')

/** `ChatUsageMeterLayer` over the usage service and a repository whose `insert` appends each row to `rows`. */
const chatUsageMeterOver = (rows: Ref.Ref<ReadonlyArray<LlmUsageColumns>>) =>
  ChatUsageMeterLayer.pipe(
    Layer.provide(LlmUsageService.layerNoDeps),
    Layer.provide(
      Layer.mock(LlmUsageRepository, {
        insert: (row) => Ref.update(rows, (all) => Arr.append(all, row)),
      }),
    ),
  )

/**
 * A request as the language model's client sends it: the recorder read as it starts, its usage
 * handed there once its answer, after a wait, ends it.
 */
const sendRequest = Effect.fnUntraced(function* (usage: LlmRequestUsage) {
  const record = yield* LlmRequestUsageRecorder
  yield* Effect.yieldNow
  yield* record(usage)
})

/** `calls` billed to `caller` by the meter in context. */
const billTo = Effect.fnUntraced(function* <A, E, R>(
  caller: ChatUsageCaller,
  calls: Effect.Effect<A, E, R>,
) {
  const meter = yield* ChatUsageMeter
  return yield* calls.pipe(meter.billTo(caller))
})

/** A row as the case reads it: its id, time and cost are the usage service's. */
const billedOf = (rows: ReadonlyArray<LlmUsageColumns>) =>
  Arr.map(rows, (row) => Struct.omit(row, ['id', 'createdAt', 'costNanousd']))

const answered = {
  _tag: 'Answered',
  model: 'claude-sonnet-5-5',
  usage: { inputTokens: 10, outputTokens: 5, cacheReadTokens: 100, cacheWriteTokens: 20 },
  stopReason: 'end_turn',
} satisfies LlmRequestUsage

describe('ChatUsageMeterLayer', () => {
  it.effect.each<{
    name: string
    usage: LlmRequestUsage
    caller: ChatUsageCaller
    expected: ReturnType<typeof billedOf>
  }>([
    {
      name: 'an answered request with its outcome and counts',
      usage: answered,
      caller: { userId: owner, purpose: 'reply' },
      expected: [
        {
          userId: owner,
          purpose: 'reply',
          model: 'claude-sonnet-5-5',
          outcome: 'end_turn',
          inputTokens: 10,
          outputTokens: 5,
          cacheReadTokens: 100,
          cacheWriteTokens: 20,
          costEstimated: false,
        },
      ],
    },
    {
      name: 'an unanswered request as an estimated timeout',
      usage: { _tag: 'Unanswered', model: 'claude-haiku-5-5', bytes: 40, maxTokens: 8 },
      caller: { userId: owner, purpose: 'title' },
      expected: [
        {
          userId: owner,
          purpose: 'title',
          model: 'claude-haiku-5-5',
          outcome: 'timeout',
          inputTokens: 0,
          outputTokens: 0,
          cacheReadTokens: 0,
          cacheWriteTokens: 0,
          costEstimated: true,
        },
      ],
    },
  ])('billTo writes $name, billed to its caller', ({ usage, caller, expected }) => {
    const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
    return Effect.gen(function* () {
      yield* billTo(caller, sendRequest(usage))

      assert.deepStrictEqual(billedOf(yield* Ref.get(rows)), expected)
    }).pipe(Effect.provide(chatUsageMeterOver(rows)))
  })

  it.effect(
    "billTo of a reply whose summary is billed inside it writes the reply's requests to 'reply' and the summary's to 'summary'",
    () => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        yield* billTo(
          { userId: owner, purpose: 'reply' },
          Effect.gen(function* () {
            yield* sendRequest(answered)
            yield* billTo({ userId: owner, purpose: 'summary' }, sendRequest(answered))
          }),
        )

        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(rows), ({ purpose }) => purpose),
          ['reply', 'summary'],
        )
      }).pipe(Effect.provide(chatUsageMeterOver(rows)))
    },
  )

  it.effect('billTo of two users at once writes each request to its own user', () => {
    const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
    return Effect.gen(function* () {
      yield* Effect.all(
        [
          billTo({ userId: owner, purpose: 'reply' }, sendRequest(answered)),
          billTo({ userId: stranger, purpose: 'title' }, sendRequest(answered)),
        ],
        { concurrency: 'unbounded' },
      )

      assert.sameDeepMembers(
        Arr.map(yield* Ref.get(rows), (row) => Struct.pick(row, ['userId', 'purpose'])),
        [
          { userId: owner, purpose: 'reply' },
          { userId: stranger, purpose: 'title' },
        ],
      )
    }).pipe(Effect.provide(chatUsageMeterOver(rows)))
  })

  it.effect(
    'billTo of an answer with no stop reason dies naming its model, writing nothing',
    () => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        const defect = yield* billTo(
          { userId: owner, purpose: 'reply' },
          sendRequest({ ...answered, stopReason: null }),
        ).pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.include(String(defect), 'a request of claude-sonnet-5-5 a usage cannot hold')
        assert.deepStrictEqual(yield* Ref.get(rows), [])
      }).pipe(Effect.provide(chatUsageMeterOver(rows)))
    },
  )
})
