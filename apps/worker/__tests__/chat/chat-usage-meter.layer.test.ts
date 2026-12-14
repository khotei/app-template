import { assert, describe, it } from '@effect/vitest'
import { Array as Arr, Effect, Layer, Redacted, Ref, Struct } from 'effect'
import {
  HttpClient,
  HttpClientError,
  type HttpClientRequest,
  HttpClientResponse,
} from 'effect/http'

import { ChatAssistant, type ChatUsageCaller, ChatUsageMeter } from '@app-template/application/chat'
import { owner, userMessageAt } from '@app-template/application/chat/testing'
import { LlmUsageService } from '@app-template/application/usage'
import { type LlmUsageColumns, LlmUsageRepository } from '@app-template/kernel/data'
import { LlmClient } from '@app-template/kernel/llm'

import { ChatUsageMeterLayer } from '#worker/chat/chat-usage-meter.layer'

type Respond = (
  request: HttpClientRequest.HttpClientRequest,
) => Effect.Effect<Response, HttpClientError.HttpClientError>

/** A Messages API response whose one text block is `text`, its usage the four counts billed. */
const message = (text: string, stopReason: string | null = 'end_turn') =>
  Response.json({
    id: 'msg_test',
    type: 'message',
    role: 'assistant',
    model: 'claude-sonnet-5-5',
    content: [{ type: 'text', text }],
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

const answered: Respond = () => Effect.succeed(message('Hello'))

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
 * The worker's meter joined to the chat's assistant over the client a key builds, whose
 * `HttpClient` responds by `respond`, and the usage service over a repository whose `insert`
 * appends each row to `rows`.
 */
const chatUsageMeterOver = (rows: Ref.Ref<ReadonlyArray<LlmUsageColumns>>, respond: Respond) =>
  Layer.mergeAll(
    ChatUsageMeterLayer.pipe(
      Layer.provide(LlmUsageService.layerNoDeps),
      Layer.provide(
        Layer.mock(LlmUsageRepository, {
          insert: (row) => Ref.update(rows, (all) => Arr.append(all, row)),
        }),
      ),
    ),
    ChatAssistant.layer({ replyModel: 'claude-sonnet-5-5', titleModel: 'claude-haiku-5-5' }).pipe(
      Layer.provide(LlmClient.layerClientFromKey(Redacted.make('sk-test-key'))),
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

const hi = [userMessageAt(1, 'Hi')]

/** The assistant's reply to `hi`, billed to `caller` by the meter in context. */
const replyBilledTo = Effect.fnUntraced(function* (caller: ChatUsageCaller) {
  const assistant = yield* ChatAssistant
  const meter = yield* ChatUsageMeter
  return yield* assistant.reply(hi).pipe(meter.billTo(caller))
})

/** A row as the case reads it: its id, time and cost are the usage service's. */
const billedOf = (rows: ReadonlyArray<LlmUsageColumns>) =>
  Arr.map(rows, (row) => Struct.omit(row, ['id', 'createdAt', 'costNanousd']))

describe('ChatUsageMeterLayer', () => {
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
      name: 'a request cut by a timeout as an estimated timeout',
      respond: timedOut,
      expected: [
        {
          userId: owner,
          purpose: 'reply',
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
    "billTo of the assistant's reply writes $name, billed to its caller",
    ({ respond, expected }) => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        yield* replyBilledTo({ userId: owner, purpose: 'reply' }).pipe(Effect.exit)

        assert.deepStrictEqual(billedOf(yield* Ref.get(rows)), expected)
      }).pipe(Effect.provide(chatUsageMeterOver(rows, respond)))
    },
  )

  it.effect(
    "billTo of a reply whose summary is billed inside it writes the reply's request to 'reply' and the summary's to 'summary'",
    () => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        const assistant = yield* ChatAssistant
        const meter = yield* ChatUsageMeter

        yield* Effect.gen(function* () {
          yield* assistant.reply(hi)
          yield* assistant.summarise(hi).pipe(meter.billTo({ userId: owner, purpose: 'summary' }))
        }).pipe(meter.billTo({ userId: owner, purpose: 'reply' }))

        assert.deepStrictEqual(
          Arr.map(yield* Ref.get(rows), ({ purpose }) => purpose),
          ['reply', 'summary'],
        )
      }).pipe(Effect.provide(chatUsageMeterOver(rows, answered)))
    },
  )

  it.effect(
    'billTo of an answer with no stop reason dies naming its model, writing nothing',
    () => {
      const rows = Ref.makeUnsafe<ReadonlyArray<LlmUsageColumns>>([])
      return Effect.gen(function* () {
        const defect = yield* replyBilledTo({ userId: owner, purpose: 'reply' }).pipe(
          Effect.catchDefect((defect) => Effect.succeed(defect)),
        )

        assert.include(String(defect), 'a request of claude-sonnet-5-5 a usage cannot hold')
        assert.deepStrictEqual(yield* Ref.get(rows), [])
      }).pipe(
        Effect.provide(chatUsageMeterOver(rows, () => Effect.succeed(message('Hello', null)))),
      )
    },
  )
})
