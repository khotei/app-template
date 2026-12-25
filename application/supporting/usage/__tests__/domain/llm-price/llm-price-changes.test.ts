import { assert, describe, it } from '@effect/vitest'

import { haiku, sonnet, storedHaiku, storedSonnet } from '#testing/usage/llm-price.test-fixture'
import { LlmPriceChanges } from '#usage/domain/llm-price/llm-price-changes'
import { LlmPrice } from '#usage/domain/llm-price/llm-price.model'

describe('LlmPriceChanges.diff', () => {
  it("creates the price of a model with none stored, though another model's equals it", () => {
    const haikuAtSonnetPrices = new LlmPrice({ ...storedSonnet, model: haiku.model })

    const changes = LlmPriceChanges.diff([sonnet], [haikuAtSonnetPrices])

    assert.deepStrictEqual(changes, { create: [sonnet], update: [] })
  })

  it('leaves a model whose four prices equal its stored ones', () => {
    const changes = LlmPriceChanges.diff([sonnet], [storedSonnet])

    assert.deepStrictEqual(changes, { create: [], update: [] })
  })

  it('leaves a stored model the list lacks', () => {
    const changes = LlmPriceChanges.diff([sonnet], [storedSonnet, storedHaiku])

    assert.deepStrictEqual(changes, { create: [], update: [] })
  })

  it.each([
    { name: 'input', price: { inputNanousd: 2_010 } },
    { name: 'cache-write', price: { cacheWriteNanousd: 2_510 } },
    { name: 'cache-read', price: { cacheReadNanousd: 110 } },
    { name: 'output', price: { outputNanousd: 10_010 } },
  ])('updates a stored price to the listed one when its $name price differs', ({ price }) => {
    const changes = LlmPriceChanges.diff([{ ...sonnet, ...price }], [storedHaiku, storedSonnet])

    assert.deepStrictEqual(changes, {
      create: [],
      update: [new LlmPrice({ ...storedSonnet, ...price })],
    })
  })
})
