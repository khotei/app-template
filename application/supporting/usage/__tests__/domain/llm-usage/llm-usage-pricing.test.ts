import { assert, describe, it } from '@effect/vitest'
import { DateTime } from 'effect'

import { UserId } from '@app-template/application/user/domain'

import { type LlmUsage, LlmUsagePurpose } from '#usage/domain/llm-usage/llm-usage.model'
import { type LlmBilledRequest, LlmUsagePricing } from '#usage/domain/llm-usage/llm-usage-pricing'

const user = UserId.make('0192d4e0-7b3a-7c00-8000-000000000010')

const periodStartedAt = DateTime.makeUnsafe('2026-12-15T10:00:00.000Z')

/** A price of each kind of token apart from the others, so a rate taken for another shows. */
const price = {
  inputNanousd: 2_000,
  cacheWriteNanousd: 2_500,
  cacheReadNanousd: 100,
  outputNanousd: 10_000,
}

describe('LlmUsagePricing.build', () => {
  it.each<{
    readonly name: string
    readonly request: LlmBilledRequest
    readonly usage: typeof LlmUsage.jsonCreate.Type
  }>([
    {
      name: 'an answered request as its outcome and counts at its exact cost',
      request: {
        _tag: 'Answered',
        userId: user,
        periodStartedAt,
        purpose: LlmUsagePurpose.make('reply'),
        model: 'claude-sonnet-5-5',
        outcome: 'end_turn',
        inputTokens: 10,
        cacheWriteTokens: 20,
        cacheReadTokens: 100,
        outputTokens: 5,
      },
      usage: {
        userId: user,
        periodStartedAt,
        purpose: LlmUsagePurpose.make('reply'),
        model: 'claude-sonnet-5-5',
        outcome: 'end_turn',
        inputTokens: 10,
        cacheWriteTokens: 20,
        cacheReadTokens: 100,
        outputTokens: 5,
        costNanousd: 130_000,
        costEstimated: false,
      },
    },
    {
      name: 'an unanswered request as a timeout of no tokens at its estimate',
      request: {
        _tag: 'Unanswered',
        userId: user,
        periodStartedAt,
        purpose: LlmUsagePurpose.make('title'),
        model: 'claude-haiku-5-5',
        bytes: 40,
        maxTokens: 8,
      },
      usage: {
        userId: user,
        periodStartedAt,
        purpose: LlmUsagePurpose.make('title'),
        model: 'claude-haiku-5-5',
        outcome: 'timeout',
        inputTokens: 0,
        cacheWriteTokens: 0,
        cacheReadTokens: 0,
        outputTokens: 0,
        costNanousd: 160_000,
        costEstimated: true,
      },
    },
  ])('builds $name, in the period it was billed in', ({ request, usage }) => {
    assert.deepStrictEqual(LlmUsagePricing.build(request, price), usage)
  })
})
