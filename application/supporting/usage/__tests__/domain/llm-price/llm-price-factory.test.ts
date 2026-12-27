import { assert, describe, it } from '@effect/vitest'
import { DateTime, Struct } from 'effect'

import { sonnet, storedSonnet } from '#testing/usage/llm-price.test-fixture'
import { LlmPriceFactory } from '#usage/domain/llm-price/llm-price-factory'
import { LlmPrice } from '#usage/domain/llm-price/llm-price.model'

describe('LlmPriceFactory.buildLlmPrice', () => {
  it('makes a new price of the listed model, of the id and times it is handed', () => {
    const generated = Struct.pick(storedSonnet, ['createdAt', 'id', 'updatedAt'])

    assert.deepStrictEqual(LlmPriceFactory.buildLlmPrice(sonnet, generated), storedSonnet)
  })

  it('replaces the four token prices of a stored price alone', () => {
    const older = new LlmPrice({
      ...storedSonnet,
      cacheReadNanousd: 1,
      cacheWriteNanousd: 2,
      inputNanousd: 3,
      outputNanousd: 4,
      updatedAt: DateTime.makeUnsafe('2026-12-02T00:00:00.000Z'),
    })

    assert.deepStrictEqual(
      LlmPriceFactory.buildLlmPrice(sonnet, older),
      new LlmPrice({ ...storedSonnet, updatedAt: older.updatedAt }),
    )
  })
})
