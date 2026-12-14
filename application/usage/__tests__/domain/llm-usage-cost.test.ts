import { assert, describe, it } from '@effect/vitest'

import { LlmUsageCost } from '#usage/domain/llm-usage-cost'

describe('LlmUsageCost.build', () => {
  it('prices each kind of token at its rate', () => {
    const cost = LlmUsageCost.build({
      model: 'claude-sonnet-5-5',
      inputTokens: 10,
      cacheWriteTokens: 20,
      cacheReadTokens: 100,
      outputTokens: 5,
    })

    assert.strictEqual(cost, 130_000)
  })
})

describe('LlmUsageCost.estimate', () => {
  it.each([
    { model: 'claude-sonnet-5-5', bytes: 10, maxTokens: 5, cost: 70_000 },
    { model: 'claude-haiku-5-5', bytes: 40, maxTokens: 8, cost: 8_000 },
  ] as const)(
    'prices $bytes bytes as input and $maxTokens tokens as output on $model',
    ({ model, bytes, maxTokens, cost }) => {
      assert.strictEqual(LlmUsageCost.estimate(model, { bytes, maxTokens }), cost)
    },
  )
})
