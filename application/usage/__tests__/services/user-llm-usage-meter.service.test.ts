import { AnthropicClient, type Generated } from '@effect/ai-anthropic'
import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Redacted, Ref, Struct } from 'effect'
import {
  HttpClient,
  HttpClientError,
  type HttpClientRequest,
  HttpClientResponse,
} from 'effect/http'

import { UserId } from '@app-template/application/user/model'
import type { LlmUsageColumns } from '@app-template/kernel/data'
import { LlmClient } from '@app-template/kernel/llm'

import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import type { UserLlmUsageOwner } from '#usage/domain/llm-usage.model'
import { LlmUsagePurpose } from '#usage/domain/llm-usage.model'
import { LlmUsageService } from '#usage/services/llm-usage.service'
import { UserLlmUsageMeter } from '#usage/services/user-llm-usage-meter.service'

type Respond = (
  request: HttpClientRequest.HttpClientRequest,
) => Effect.Effect<Response, HttpClientError.HttpClientError>

const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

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
 * The meter over the usage service, a repository whose `insert` appends each row to `rows`, and
 * the language model's client a key builds, whose `HttpClient` responds by `respond`.
 */
const userLlmUsageMeterOver = (rows: Ref.Ref<ReadonlyArray<LlmUsageColumns>>, respond: Respond) =>
  Layer.mergeAll(
    UserLlmUsageMeter.layerNoDeps.pipe(
      Layer.provide(LlmUsageService.layerNoDeps),
      Layer.provide(
        Layer.mock(LlmUsageRepository, {
          insert: (row) => Ref.update(rows, (all) => Arr.append(all, row)),
        }),
      ),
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

/** One request of the client, billed to `owner` by the meter in context. */
const sendBilledTo = Effect.fnUntraced(function* (owner: UserLlmUsageOwner) {
  const client = yield* AnthropicClient.AnthropicClient
  const meter = yield* UserLlmUsageMeter
  return yield* client.createMessage({ payload }).pipe(meter.billTo(owner))
})

/** A row as the case reads it: its id, time and cost are the usage service's. */
const billedOf = (rows: ReadonlyArray<LlmUsageColumns>) =>
  Arr.map(rows, (row) => Struct.omit(row, ['id', 'createdAt', 'costNanousd']))

describe('UserLlmUsageMeter', () => {
  it.effect.each<{
    name: string
    respond: Respond
    expected: ReturnType<typeof billedOf>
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
        },
      ],
    },
  ])(
    "billTo of the client's request writes $name, billed to its owner",
    ({ respond, expected }) => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        yield* sendBilledTo({ userId: user, purpose: LlmUsagePurpose.make('reply') }).pipe(
          Effect.exit,
        )

        assert.deepStrictEqual(billedOf(yield* Ref.get(rows)), expected)
      }).pipe(Effect.provide(userLlmUsageMeterOver(rows, respond)))
    },
  )

  it.effect(
    "billTo of a reply whose summary is billed inside it writes the reply's request to 'reply' and the summary's to 'summary'",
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

  it.effect(
    'billTo of an answer with no stop reason dies naming its model, writing nothing',
    () => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        const defect = yield* sendBilledTo({
          userId: user,
          purpose: LlmUsagePurpose.make('reply'),
        }).pipe(Effect.catchDefect((defect) => Effect.succeed(defect)))

        assert.include(String(defect), 'a request of claude-sonnet-5-5 a usage cannot hold')
        assert.deepStrictEqual(yield* Ref.get(rows), [])
      }).pipe(Effect.provide(userLlmUsageMeterOver(rows, () => Effect.succeed(message(null)))))
    },
  )
})
