import { Context, Effect, Layer, type Option, type Types } from 'effect'
import type { SetRequired } from 'type-fest'

import { EntityOrder, Where, type WhereRange } from '@app-template/kernel/data'
import { SchemaRowCodec } from '@app-template/packages/schema'

import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsage } from '#usage/domain/llm-usage/llm-usage.model'
import { LlmUsageTotals } from '#usage/domain/llm-usage-totals/llm-usage-totals.model'

/** Usages, one user's, or every user's created from a time. */
export type LlmUsageWhere = Types.Simplify<
  | (Pick<LlmUsage, 'userId'> & {
      readonly createdAt?: WhereRange<LlmUsage['createdAt']>
      readonly periodStartedAt?: WhereRange<LlmUsage['periodStartedAt']>
    })
  | (Partial<Pick<LlmUsage, 'userId'>> & {
      readonly createdAt: SetRequired<WhereRange<LlmUsage['createdAt']>, 'from'>
      readonly periodStartedAt?: WhereRange<LlmUsage['periodStartedAt']>
    })
>

export class LlmUsageStore extends Context.Service<
  LlmUsageStore,
  {
    readonly create: (usage: typeof LlmUsage.jsonCreate.Type) => Effect.Effect<LlmUsage>
    /** The totals of the usages `where` selects, zero of each where it selects none. */
    readonly aggregate: (where: LlmUsageWhere) => Effect.Effect<LlmUsageTotals>
    /** The earliest usage `where` selects, none where it selects none. */
    readonly getFirst: (
      where: Types.Simplify<SetRequired<LlmUsageWhere, 'userId'>>,
    ) => Effect.Effect<Option.Option<LlmUsage>>
  }
>()('@app-template/application/supporting/usage/services/llm-usage/LlmUsageStore', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageRepository

    const create = Effect.fn('LlmUsageStore.create')(function* (
      usage: typeof LlmUsage.jsonCreate.Type,
    ) {
      const { set, row } = yield* SchemaRowCodec.makeInsert(LlmUsage)(usage)

      yield* usages.insert(row)
      return new LlmUsage(set)
    })

    const aggregate = Effect.fn('LlmUsageStore.aggregate')(
      (where: LlmUsageWhere) => usages.aggregate(Where.encode(where)),
      Effect.map((totals) => new LlmUsageTotals(totals)),
    )

    const getFirst = Effect.fn('LlmUsageStore.getFirst')(
      (where: Types.Simplify<SetRequired<LlmUsageWhere, 'userId'>>) =>
        usages.selectOne(Where.encode(where), { orderBy: EntityOrder.inCreationOrder }),
      Effect.flatMap((row) => SchemaRowCodec.decodeOne(LlmUsage)(row)),
    )

    return { create, aggregate, getFirst }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageRepository.layer))
}
