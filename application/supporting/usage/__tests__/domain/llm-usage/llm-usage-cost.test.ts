import { assert, describe, it } from '@effect/vitest'

import { tokenPrices } from '#testing/usage/llm-price.test-fixture'
import { LlmUsageCost } from '#usage/domain/llm-usage/llm-usage-cost'

describe('LlmUsageCost.build', () => {
  it('prices each kind of token at its price', () => {
    const cost = LlmUsageCost.build(
      { cacheReadTokens: 100, cacheWriteTokens: 20, inputTokens: 10, outputTokens: 5 },
      tokenPrices,
    )

    assert.strictEqual(cost, 130_000)
  })
})

describe('LlmUsageCost.buildEstimatedOutputTokens', () => {
  it.each([
    { textBytes: 0, tokens: 0 },
    { textBytes: 3, tokens: 1 },
    { textBytes: 4, tokens: 2 },
  ])('counts $textBytes bytes of text as $tokens tokens', ({ textBytes, tokens }) => {
    assert.strictEqual(LlmUsageCost.buildEstimatedOutputTokens(textBytes), tokens)
  })
})

describe('LlmUsageCost.buildEstimated', () => {
  it.each([
    { bytes: 10, cost: 70_000, maxTokens: 5 },
    { bytes: 40, cost: 160_000, maxTokens: 8 },
  ])(
    'prices $bytes bytes as input and $maxTokens tokens as output',
    ({ bytes, maxTokens, cost }) => {
      assert.strictEqual(LlmUsageCost.buildEstimated({ bytes, maxTokens }, tokenPrices), cost)
    },
  )
})
