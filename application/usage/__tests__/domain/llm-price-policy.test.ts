import { assert, describe, it } from '@effect/vitest'

import { epoch } from '@app-template/packages/testing'

import { LlmPrice, llmPriceDefaults } from '#usage/domain/llm-price.model'
import { LlmPriceId } from '#usage/domain/llm-price.util'
import { LlmPricePolicy } from '#usage/domain/llm-price-policy'

const sonnet = llmPriceDefaults['claude-sonnet-5-5']
const haiku = llmPriceDefaults['claude-haiku-5-5']

/** Sonnet's row, at the page's price. */
const sonnetRow = new LlmPrice({
  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e1'),
  model: 'claude-sonnet-5-5',
  ...sonnet,
  createdAt: epoch,
  updatedAt: epoch,
})

/** Haiku's row, at the page's price. */
const haikuRow = new LlmPrice({
  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e2'),
  model: 'claude-haiku-5-5',
  ...haiku,
  createdAt: epoch,
  updatedAt: epoch,
})

describe('LlmPricePolicy.buildChanges', () => {
  it('creates the price of each model with no row', () => {
    const changes = LlmPricePolicy.buildChanges([haikuRow], llmPriceDefaults)

    assert.deepStrictEqual(changes, {
      create: [{ model: 'claude-sonnet-5-5', ...sonnet }],
      update: [],
    })
  })

  it("leaves a model whose prices equal its row's, whatever the row's id and times", () => {
    const changes = LlmPricePolicy.buildChanges([sonnetRow, haikuRow], llmPriceDefaults)

    assert.deepStrictEqual(changes, { create: [], update: [] })
  })

  it.each([
    { name: 'input', price: { ...sonnet, inputNanousd: 2_010 } },
    { name: 'cache-write', price: { ...sonnet, cacheWriteNanousd: 2_510 } },
    { name: 'cache-read', price: { ...sonnet, cacheReadNanousd: 110 } },
    { name: 'output', price: { ...sonnet, outputNanousd: 10_010 } },
  ])("updates a model's row to the prices when its $name price differs", ({ price }) => {
    const prices = { ...llmPriceDefaults, 'claude-sonnet-5-5': price }

    const changes = LlmPricePolicy.buildChanges([sonnetRow, haikuRow], prices)

    assert.deepStrictEqual(changes, {
      create: [],
      update: [{ ...sonnetRow, ...price }],
    })
  })
})
