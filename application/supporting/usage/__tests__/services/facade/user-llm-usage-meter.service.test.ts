import { AnthropicClient, type Generated } from '@effect/ai-anthropic'
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, DateTime, Effect, Layer, Option, Redacted, Ref, Struct } from 'effect'
import {
  HttpClient,
  HttpClientError,
  type HttpClientRequest,
  HttpClientResponse,
} from 'effect/http'

import { UserId } from '@app-template/application/user/domain'
import type { LlmPriceColumns, LlmUsageColumns } from '@app-template/kernel/data'
import { LlmClient } from '@app-template/kernel/llm'
import { epoch, recordLogs } from '@app-template/packages/testing'

import { LlmPriceRepository } from '#usage/data/llm-price.repository'
import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmPriceNotFoundError } from '#usage/domain/llm-price/llm-price.model'
import { LlmUsagePurpose } from '#usage/domain/llm-usage/llm-usage.model'
import {
  UserLlmUsageMeter,
  type UserLlmUsageOwner,
} from '#usage/services/facade/user-llm-usage-meter.service'
import { LlmPriceStore } from '#usage/services/llm-price/llm-price-store.service'
import { LlmUsagePeriodCalculator } from '#usage/services/llm-usage-period/llm-usage-period-calculator.service'
import { LlmUsageStore } from '#usage/services/llm-usage/llm-usage-store.service'

type Respond = (
  request: HttpClientRequest.HttpClientRequest,
) => Effect.Effect<Response, HttpClientError.HttpClientError>

const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

/** Sonnet's row, priced apart from the code's defaults so a cost shows which it took. */
const sonnetPrice: LlmPriceColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000e1',
  model: 'claude-sonnet-5-5',
  inputNanousd: 3_000,
  cacheWriteNanousd: 3_750,
  cacheReadNanousd: 300,
  outputNanousd: 15_000,
  createdAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-01T00:00:00.000Z')),
  updatedAt: DateTime.toDateUtc(DateTime.makeUnsafe('2026-12-01T00:00:00.000Z')),
}

/** Haiku's row, priced apart from the code's defaults and from Sonnet's row. */
const haikuPrice: LlmPriceColumns = {
  ...sonnetPrice,
  id: '0192d4e0-7b3a-7c00-8000-0000000000e2',
  model: 'claude-haiku-5-5',
  inputNanousd: 200,
  cacheWriteNanousd: 250,
  cacheReadNanousd: 20,
  outputNanousd: 1_000,
}

/** A usage of the user, billed earlier in a period; the case sets its times. */
const sonnetUsage: LlmUsageColumns = {
  id: '0192d4e0-7b3a-7c00-8000-0000000000c1',
  userId: user,
  purpose: 'reply',
  outcome: 'end_turn',
  model: 'claude-sonnet-5-5',
  inputTokens: 10,
  outputTokens: 5,
  cacheReadTokens: 100,
  cacheWriteTokens: 20,
  costNanousd: 2_000_000_000,
  costEstimated: false,
  periodStartedAt: DateTime.toDateUtc(epoch),
  createdAt: DateTime.toDateUtc(epoch),
}

const payload = {
  model: 'claude-sonnet-5-5',
  max_tokens: 16_000,
  messages: [{ role: 'user', content: 'Hi' }],
} satisfies typeof Generated.BetaCreateMessageParams.Encoded

/** A Messages API response, its usage the four counts a request is billed by. */
const message = (stopReason: string | null = 'end_turn') =>
  Response.json({
    id: 'msg_test',
    type: 'message',
    role: 'assistant',
    model: 'claude-sonnet-5-5',
    content: [{ type: 'text', text: 'Hello' }],
    stop_reason: stopReason,
    stop_sequence: null,
    usage: {
      cache_creation: null,
      cache_creation_input_tokens: 20,
      cache_read_input_tokens: 100,
      input_tokens: 10,
      output_tokens: 5,
      service_tier: null,
    },
  })

const answered: Respond = () => Effect.succeed(message())

const timedOut: Respond = (request) =>
  Effect.fail(
    new HttpClientError.HttpClientError({
      reason: new HttpClientError.TransportError({
        request,
        description: 'The operation timed out.',
      }),
    }),
  )

/**
 * The meter over the usage and price services, a usage repository whose `insert` appends each row
 * to `rows` and whose `selectOne` finds `open`, the first usage of the user's open period, a
 * price repository whose `selectOne` finds the row of `prices` of the model its where names, and
 * the language model's client a key builds, whose `HttpClient` responds by `respond`.
 */
const userLlmUsageMeterOver = (
  rows: Ref.Ref<ReadonlyArray<LlmUsageColumns>>,
  respond: Respond,
  {
    prices = [sonnetPrice, haikuPrice],
    open = Option.none(),
  }: {
    readonly prices?: ReadonlyArray<LlmPriceColumns>
    readonly open?: Option.Option<LlmUsageColumns>
  } = {},
) =>
  Layer.mergeAll(
    UserLlmUsageMeter.layerNoDeps.pipe(
      Layer.provide(LlmUsagePeriodCalculator.layerNoDeps),
      Layer.provide([LlmUsageStore.layerNoDeps, LlmPriceStore.layerNoDeps]),
      Layer.provide([
        Layer.mock(LlmUsageRepository, {
          insert: (row) => Ref.update(rows, (all) => Arr.append(all, row)),
          selectOne: () => Effect.succeed(open),
        }),
        Layer.mock(LlmPriceRepository, {
          selectOne: (where) =>
            Effect.succeed(Arr.findFirst(prices, (price) => price.model === where.model)),
        }),
      ]),
    ),
    LlmClient.layerClientFromKey(Redacted.make('sk-test-key')).pipe(
      Layer.provide(
        Layer.succeed(
          HttpClient.HttpClient,
          HttpClient.make((request) =>
            respond(request).pipe(
              Effect.map((response) => HttpClientResponse.fromWeb(request, response)),
            ),
          ),
        ),
      ),
    ),
  )

/** One request of the client, `request` or Sonnet's `payload`, billed to `owner` by the meter in context. */
const sendBilledTo = Effect.fnUntraced(function* (
  owner: UserLlmUsageOwner,
  request: typeof Generated.BetaCreateMessageParams.Encoded = payload,
) {
  const client = yield* AnthropicClient.AnthropicClient
  const meter = yield* UserLlmUsageMeter
  return yield* client.createMessage({ payload: request }).pipe(meter.billTo(owner))
})

describe('UserLlmUsageMeter', () => {
  describe('billTo', () => {
    it.effect.each<{
      name: string
      respond: Respond
      expected: ReadonlyArray<Omit<LlmUsageColumns, 'costNanousd' | 'createdAt' | 'id'>>
    }>([
      {
        name: 'an answered request with its outcome and counts',
        respond: answered,
        expected: [
          {
            userId: user,
            purpose: LlmUsagePurpose.make('reply'),
            model: 'claude-sonnet-5-5',
            outcome: 'end_turn',
            inputTokens: 10,
            outputTokens: 5,
            cacheReadTokens: 100,
            cacheWriteTokens: 20,
            costEstimated: false,
            periodStartedAt: DateTime.toDateUtc(epoch),
          },
        ],
      },
      {
        name: 'a request cut by a timeout as an estimated timeout',
        respond: timedOut,
        expected: [
          {
            userId: user,
            purpose: LlmUsagePurpose.make('reply'),
            model: 'claude-sonnet-5-5',
            outcome: 'timeout',
            inputTokens: 0,
            outputTokens: 0,
            cacheReadTokens: 0,
            cacheWriteTokens: 0,
            costEstimated: true,
            periodStartedAt: DateTime.toDateUtc(epoch),
          },
        ],
      },
    ])(
      "of the client's request writes $name, billed to its owner in a period starting now",
      ({ respond, expected }) => {
        const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
        return Effect.gen(function* () {
          yield* sendBilledTo({ userId: user, purpose: LlmUsagePurpose.make('reply') }).pipe(
            Effect.exit,
          )

          // its id and time are the usage service's, its cost the pricing's
          assert.deepStrictEqual(
            Arr.map(yield* Ref.get(rows), (row) =>
              Struct.omit(row, ['id', 'createdAt', 'costNanousd']),
            ),
            expected,
          )
        }).pipe(Effect.provide(userLlmUsageMeterOver(rows, respond)))
      },
    )

    it.effect.each([
      { model: 'claude-sonnet-5-5', cost: 210_000 },
      { model: 'claude-haiku-5-5', cost: 14_000 },
    ] as const)(
      "of an answered request of $model writes its cost at its model's row",
      ({ model, cost }) => {
        const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
        const { logs, layer: logger } = recordLogs()
        return Effect.gen(function* () {
          yield* sendBilledTo(
            { userId: user, purpose: LlmUsagePurpose.make('reply') },
            { ...payload, model },
          )

          assert.deepStrictEqual(
            Arr.map(yield* Ref.get(rows), (row) => row.costNanousd),
            [cost],
          )
          assert.deepStrictEqual(logs, [])
        }).pipe(Effect.provide([userLlmUsageMeterOver(rows, answered), logger]))
      },
    )

    it.effect(
      "of an answered request of a model with no row writes its cost at llmPriceDefaults' price and warns, naming the model",
      () => {
        const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
        const { logs, layer: logger } = recordLogs('model')
        return Effect.gen(function* () {
          yield* sendBilledTo({ userId: user, purpose: LlmUsagePurpose.make('reply') })

          assert.deepStrictEqual(
            Arr.map(yield* Ref.get(rows), (row) => row.costNanousd),
            [130_000],
          )
          assert.deepStrictEqual(
            Arr.map(logs, (line) => Struct.pick(line, ['level', 'message', 'annotations'])),
            [
              {
                level: 'Warn',
                message: 'usage priced by defaults',
                annotations: { model: 'claude-sonnet-5-5' },
              },
            ],
          )
          const error = logs[0]?.error
          assert.instanceOf(error, LlmPriceNotFoundError)
          assert.deepStrictEqual(Struct.pick(error, ['model']), { model: 'claude-sonnet-5-5' })
        }).pipe(Effect.provide([userLlmUsageMeterOver(rows, answered, { prices: [] }), logger]))
      },
    )

    it.effect(
      "of a reply whose summary is billed inside it writes the reply's request to 'reply' and the summary's to 'summary'",
      () => {
        const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
        return Effect.gen(function* () {
          const meter = yield* UserLlmUsageMeter

          yield* Effect.gen(function* () {
            const client = yield* AnthropicClient.AnthropicClient
            yield* client.createMessage({ payload })
            yield* sendBilledTo({ userId: user, purpose: LlmUsagePurpose.make('summary') })
          }).pipe(meter.billTo({ userId: user, purpose: LlmUsagePurpose.make('reply') }))

          assert.deepStrictEqual(
            Arr.map(yield* Ref.get(rows), ({ purpose }) => purpose),
            ['reply', 'summary'],
          )
        }).pipe(Effect.provide(userLlmUsageMeterOver(rows, answered)))
      },
    )

    it.effect('of an answer with no stop reason dies naming its model, writing nothing', () => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        const defect = yield* sendBilledTo({
          userId: user,
          purpose: LlmUsagePurpose.make('reply'),
        }).pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.include(String(defect), 'a request of claude-sonnet-5-5 a usage cannot hold')
        assert.deepStrictEqual(yield* Ref.get(rows), [])
      }).pipe(Effect.provide(userLlmUsageMeterOver(rows, () => Effect.succeed(message(null)))))
    })

    it.effect('of a user with an open period writes the request in it', () => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      const startedAt = DateTime.toDateUtc(DateTime.makeUnsafe('1969-12-31T14:00:00.000Z'))
      const open = { ...sonnetUsage, periodStartedAt: startedAt, createdAt: startedAt }
      return Effect.gen(function* () {
        yield* sendBilledTo({ userId: user, purpose: LlmUsagePurpose.make('title') })

        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(rows), ({ periodStartedAt }) => periodStartedAt),
          [startedAt],
        )
      }).pipe(Effect.provide(userLlmUsageMeterOver(rows, answered, { open: Option.some(open) })))
    })
  })
})
