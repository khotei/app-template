import { assert, describe, it } from '@effect/vitest'
import { Effect, Layer } from 'effect'
import { SqlError } from 'effect/sql'

import { DatabaseClient, llmPrices } from '@app-template/kernel/data'
import { DatabaseClientTest } from '@app-template/kernel/data/testing/e2e'
import { DbTransaction } from '@app-template/packages/db'

import { haiku, sonnet, storedHaiku } from '#testing/usage/llm-price.test-fixture'
import type { LlmModelPrice } from '#usage/domain/llm-price/llm-price.model'
import { LlmPricePageClient } from '#usage/infra/adapters/llm-price-page.client'
import { LlmPriceRepository } from '#usage/infra/data/llm-price.repository'
import { RefreshLlmPriceUseCase } from '#usage/use-cases/refresh-llm-price.use-case'

/** Haiku's price at another output price than its stored one. */
const changedHaiku = { ...haiku, outputNanousd: 600 }

/** The input price of each model with one stored, by model. */
const readInputPrices = Effect.gen(function* () {
  const db = yield* DatabaseClient
  return yield* db
    .select({ inputNanousd: llmPrices.inputNanousd, model: llmPrices.model })
    .from(llmPrices)
    .orderBy(llmPrices.model)
})

/** The refresh over Postgres and a page that lists `listed`. */
const layerRefreshLlmPriceUseCaseTest = (listed: ReadonlyArray<LlmModelPrice>) =>
  RefreshLlmPriceUseCase.layerNoDeps.pipe(
    Layer.provide([
      DbTransaction.layer,
      Layer.mock(LlmPricePageClient, { read: Effect.succeed(listed) }),
    ]),
    Layer.provideMerge(LlmPriceRepository.layer),
    Layer.provideMerge(DatabaseClientTest),
  )

describe('RefreshLlmPriceUseCase', () => {
  describe('refresh', () => {
    it.effect('dies and stores no new price when Postgres refuses a changed one', () =>
      Effect.gen(function* () {
        const refreshes = yield* RefreshLlmPriceUseCase
        const prices = yield* LlmPriceRepository
        const db = yield* DatabaseClient
        yield* prices.insert(storedHaiku)
        // The update is the last write of a refresh, after the new price's insert.
        yield* db.execute(
          `ALTER TABLE llm_prices ADD CONSTRAINT refuse_price CHECK (output_nanousd <> 600)`,
        )

        const defect = yield* refreshes.refresh.pipe(
          Effect.catchDefect((defect) => Effect.succeed(defect)),
        )

        assert(SqlError.isSqlError(defect))
        assert.strictEqual(defect.reason._tag, 'ConstraintError')
        assert.include(String(defect.reason.cause), 'refuse_price')
        assert.deepStrictEqual(yield* readInputPrices, [
          { inputNanousd: storedHaiku.inputNanousd, model: haiku.model },
        ])
      }).pipe(Effect.provide(layerRefreshLlmPriceUseCaseTest([sonnet, changedHaiku]))),
    )
  })
})
