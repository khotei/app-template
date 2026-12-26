import { DateTime } from 'effect'

import {
  type LlmModelPrice,
  LlmPrice,
  llmPriceDefaults,
  type LlmTokenPrices,
} from '#usage/domain/llm-price/llm-price.model'
import { LlmPriceId } from '#usage/domain/llm-price/llm-price.util'

/**
 * A fixture: a price of each kind of token apart from the others, so a rate taken for another
 * shows.
 */
export const tokenPrices = {
  cacheReadNanousd: 100,
  cacheWriteNanousd: 2_500,
  inputNanousd: 2_000,
  outputNanousd: 10_000,
} as const satisfies LlmTokenPrices

/** A fixture: Sonnet's price, as the pricing page lists it. */
export const sonnet = {
  model: 'claude-sonnet-5-5',
  ...llmPriceDefaults['claude-sonnet-5-5'],
} as const satisfies LlmModelPrice

/** A fixture: Haiku's price, as the pricing page lists it. */
export const haiku = {
  model: 'claude-haiku-5-5',
  ...llmPriceDefaults['claude-haiku-5-5'],
} as const satisfies LlmModelPrice

const storedAt = DateTime.makeUnsafe('2026-12-01T00:00:00.000Z')

/** A fixture: Sonnet's price as stored, at the page's prices. */
export const storedSonnet = new LlmPrice({
  ...sonnet,
  createdAt: storedAt,
  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e1'),
  updatedAt: storedAt,
})

/** A fixture: Haiku's price as stored, at the page's prices. */
export const storedHaiku = new LlmPrice({
  ...haiku,
  createdAt: storedAt,
  id: LlmPriceId.make('0192d4e0-7b3a-7c00-8000-0000000000e2'),
  updatedAt: storedAt,
})
