import { assert, describe, it } from '@effect/vitest'
import { DateTime } from 'effect'

import { UserId } from '@app-template/application/user/domain'

import { type LlmBilledRequest, LlmUsagePricing } from '#usage/domain/llm-usage/llm-usage-pricing'
import { LlmUsage, LlmUsagePurpose } from '#usage/domain/llm-usage/llm-usage.model'
import { LlmUsageId } from '#usage/domain/llm-usage/llm-usage.util'

const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

const periodStartedAt = DateTime.makeUnsafe('2026-12-15T10:00:00.000Z')

/** What the caller generates of a new usage. */
const minted = {
  createdAt: DateTime.makeUnsafe('2026-12-15T11:30:00.000Z'),
  id: LlmUsageId.make('0192d4e0-7b3a-7c00-8000-0000000000c1'),
}

/** A price of each kind of token apart from the others, so a rate taken for another shows. */
const price = {
  cacheReadNanousd: 100,
  cacheWriteNanousd: 2_500,
  inputNanousd: 2_000,
  outputNanousd: 10_000,
}

describe('LlmUsagePricing.createLlmUsage', () => {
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
        ...minted,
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
        ...minted,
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
      assert.deepStrictEqual(LlmUsagePricing.createLlmUsage(request, { minted, price }), usage)
    },
  )
})
