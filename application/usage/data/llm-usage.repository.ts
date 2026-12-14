import { Context, Effect, Layer } from 'effect'

import { DatabaseClient, type LlmUsageColumns, llmUsages } from '@app-template/kernel/data'
import { DbQuery } from '@app-template/packages/db'

export class LlmUsageRepository extends Context.Service<
  LlmUsageRepository,
  {
    /**
     * Dies when a count or the cost is negative, when `costEstimated` is not
     * `outcome === 'timeout'`, or when no user holds `userId`.
     */
    readonly insert: (usage: LlmUsageColumns) => Effect.Effect<void>
  }
>()('@app-template/application/usage/data/LlmUsageRepository', {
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
