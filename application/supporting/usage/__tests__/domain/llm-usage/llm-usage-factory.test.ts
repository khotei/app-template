import { assert, describe, it } from '@effect/vitest'
import { DateTime } from 'effect'

import { tokenPrices } from '#testing/usage/llm-price.test-fixture'
import { user } from '#testing/usage/llm-usage.test-fixture'
import { type LlmBilledRequest, LlmUsageFactory } from '#usage/domain/llm-usage/llm-usage-factory'
import { LlmUsage, LlmUsagePurpose } from '#usage/domain/llm-usage/llm-usage.model'
import { LlmUsageId } from '#usage/domain/llm-usage/llm-usage.util'

const periodStartedAt = DateTime.makeUnsafe('2026-12-15T10:00:00.000Z')

/** What the caller generates of a new usage. */
const generated = {
  createdAt: DateTime.makeUnsafe('2026-12-15T11:30:00.000Z'),
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c1'),
}

describe('LlmUsageFactory.buildLlmUsage', () => {
  it.each<{
    readonly name: string
    readonly request: LlmBilledRequest
    readonly usage: LlmUsage
  }>([
    {
      name: 'an answered request as its outcome and counts at its exact cost',
      request: {
        _tag: 'Answered',
        cacheReadTokens: 100,
        cacheWriteTokens: 20,
        inputTokens: 10,
        model: 'claude-sonnet-5-5',
        outcome: 'end_turn',
        outputTokens: 5,
        periodStartedAt,
        purpose: LlmUsagePurpose.make('reply'),
        userId: user,
      },
      usage: new LlmUsage({
        ...generated,
        cacheReadTokens: 100,
        cacheWriteTokens: 20,
        costEstimated: false,
        costNanousd: 130_000,
        inputTokens: 10,
        model: 'claude-sonnet-5-5',
        outcome: 'end_turn',
        outputTokens: 5,
        periodStartedAt,
        purpose: LlmUsagePurpose.make('reply'),
        userId: user,
      }),
    },
    {
      name: 'a partly answered request as a timeout of its prompt and an estimated output, at their cost',
      request: {
        _tag: 'PartlyAnswered',
        cacheReadTokens: 100,
        cacheWriteTokens: 20,
        inputTokens: 10,
        model: 'claude-sonnet-5-5',
        periodStartedAt,
        purpose: LlmUsagePurpose.make('reply'),
        textBytes: 15,
        userId: user,
      },
      usage: new LlmUsage({
        ...generated,
        cacheReadTokens: 100,
        cacheWriteTokens: 20,
        costEstimated: true,
        costNanousd: 130_000,
        inputTokens: 10,
        model: 'claude-sonnet-5-5',
        outcome: 'timeout',
        outputTokens: 5,
        periodStartedAt,
        purpose: LlmUsagePurpose.make('reply'),
        userId: user,
      }),
    },
    {
      name: 'an unanswered request as a timeout of no tokens at its estimate',
      request: {
        _tag: 'Unanswered',
        bytes: 40,
        maxTokens: 8,
        model: 'claude-haiku-5-5',
        periodStartedAt,
        purpose: LlmUsagePurpose.make('title'),
        userId: user,
      },
      usage: new LlmUsage({
        ...generated,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        costEstimated: true,
        costNanousd: 160_000,
        inputTokens: 0,
        model: 'claude-haiku-5-5',
        outcome: 'timeout',
        outputTokens: 0,
        periodStartedAt,
        purpose: LlmUsagePurpose.make('title'),
        userId: user,
      }),
    },
  ])(
    'makes $name, in the period it was billed in, of the id and time it is handed',
    ({ request, usage }) => {
      assert.deepStrictEqual(
        LlmUsageFactory.buildLlmUsage(request, { generated, price: tokenPrices }),
        usage,
      )
    },
  )
})
