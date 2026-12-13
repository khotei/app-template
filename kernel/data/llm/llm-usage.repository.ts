import { Context, Effect, Layer } from 'effect'

import { DbQuery } from '@app-template/packages/db'

import { DatabaseClient } from '#kernel/data/database.client'
import { type LlmUsageColumns, llmUsages } from '#kernel/data/llm/llm-usage.table'

export class LlmUsageRepository extends Context.Service<
  LlmUsageRepository,
  {
    /**
     * Dies when a count or the cost is negative, when `costEstimated` is not
     * `outcome === 'timeout'`, or when no user holds `userId`.
     */
    readonly insert: (usage: LlmUsageColumns) => Effect.Effect<void>
  }
>()('@app-template/kernel/data/llm/LlmUsageRepository', {
  make: Effect.gen(function* () {
    const db = yield* DatabaseClient
    return {
      insert: Effect.fn('LlmUsageRepository.insert')(
        (usage) => db.insert(llmUsages).values(usage),
        DbQuery.orDie,
      ),
    }
  }),
}) {
  static readonly layer = Layer.effect(this, this.make)
}
