import { assert, describe, it } from '@effect/vitest'

import { LlmUsageCost } from '#usage/domain/llm-usage/llm-usage-cost'

/** A price of each kind of token apart from the others, so a rate taken for another shows. */
const price = {
  inputNanousd: 2_000,
  cacheWriteNanousd: 2_500,
  cacheReadNanousd: 100,
  outputNanousd: 10_000,
}

describe('LlmUsageCost.build', () => {
  it('prices each kind of token at its price', () => {
    const cost = LlmUsageCost.build(
      { inputTokens: 10, cacheWriteTokens: 20, cacheReadTokens: 100, outputTokens: 5 },
      price,
    )

    assert.strictEqual(cost, 130_000)
  })
})

describe('LlmUsageCost.buildEstimated', () => {
  it.each([
    { bytes: 10, maxTokens: 5, cost: 70_000 },
    { bytes: 40, maxTokens: 8, cost: 160_000 },
  ])(
    'prices $bytes bytes as input and $maxTokens tokens as output',
    ({ bytes, maxTokens, cost }) => {
      assert.strictEqual(LlmUsageCost.buildEstimated({ bytes, maxTokens }, price), cost)
    },
  )
})
