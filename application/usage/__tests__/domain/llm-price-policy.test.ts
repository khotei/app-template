import { assert, describe, it } from '@effect/vitest'

import { epoch } from '@app-template/packages/testing'

import { LlmPrice, llmPriceDefaults } from '#usage/domain/llm-price.model'
import { LlmPriceId } from '#usage/domain/llm-price.util'
import { LlmPricePolicy } from '#usage/domain/llm-price-policy'

const sonnet = llmPriceDefaults['claude-sonnet-5-5']

/** Sonnet's newest row, at the page's price. */
const newest = new LlmPrice({
  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e1'),
  model: 'claude-sonnet-5-5',
  ...sonnet,
  createdAt: epoch,
})

describe('LlmPricePolicy.isChanged', () => {
  it("holds no change for a price equal to the newest row's, whatever its id and time", () => {
    const page = { model: 'claude-sonnet-5-5', ...sonnet } as const

    assert.isFalse(LlmPricePolicy.isChanged(newest, page))
  })

  it.each([
    { name: 'input', price: { ...sonnet, inputNanousd: 2_010 } },
    { name: 'cache-write', price: { ...sonnet, cacheWriteNanousd: 2_510 } },
    { name: 'cache-read', price: { ...sonnet, cacheReadNanousd: 110 } },
    { name: 'output', price: { ...sonnet, outputNanousd: 10_010 } },
  ])('holds a change for a price whose $name price differs', ({ price }) => {
    assert.isTrue(LlmPricePolicy.isChanged(newest, price))
  })
})
