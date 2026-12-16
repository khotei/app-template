import { assert, describe, it } from '@effect/vitest'

import { epoch } from '@app-template/packages/testing'

import { LlmPrice, llmPriceDefaults } from '#usage/domain/llm-price/llm-price.model'
import { LlmPriceId } from '#usage/domain/llm-price/llm-price.util'
import { LlmPricePolicy } from '#usage/domain/llm-price/llm-price-policy'

/** Sonnet's price, the page's. */
const sonnet = { model: 'claude-sonnet-5-5', ...llmPriceDefaults['claude-sonnet-5-5'] } as const

/** Haiku's price, the page's. */
const haiku = { model: 'claude-haiku-5-5', ...llmPriceDefaults['claude-haiku-5-5'] } as const

describe('LlmPricePolicy.diff', () => {
  it('creates the price of a model the stored ones lack', () => {
    const changes = LlmPricePolicy.diff([sonnet, haiku], [haiku])

    assert.deepStrictEqual(changes, { create: [sonnet], update: [] })
  })

  it("leaves a model whose prices equal its stored row's, whatever the row's id and times", () => {
    const sonnetRow = new LlmPrice({
      id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e1'),
      ...sonnet,
      createdAt: epoch,
      updatedAt: epoch,
    })

    const changes = LlmPricePolicy.diff([sonnet], [sonnetRow])

    assert.deepStrictEqual(changes, { create: [], update: [] })
  })

  it.each([
    { name: 'input', price: { ...sonnet, inputNanousd: 2_010 } },
    { name: 'cache-write', price: { ...sonnet, cacheWriteNanousd: 2_510 } },
    { name: 'cache-read', price: { ...sonnet, cacheReadNanousd: 110 } },
    { name: 'output', price: { ...sonnet, outputNanousd: 10_010 } },
  ])('updates a stored model to the wanted price when its $name price differs', ({ price }) => {
    const changes = LlmPricePolicy.diff([price], [sonnet])

    assert.deepStrictEqual(changes, { create: [], update: [price] })
  })

  it('creates a new model and updates a changed one in one diff', () => {
    const changed = { ...haiku, outputNanousd: 510 }

    const changes = LlmPricePolicy.diff([sonnet, changed], [haiku])

    assert.deepStrictEqual(changes, { create: [sonnet], update: [changed] })
  })
})
