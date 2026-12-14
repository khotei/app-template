import { Context, Effect, Layer } from 'effect'

import { RowCodec } from '@app-template/packages/schema'

import { LlmUsageRepository } from '#usage/data/llm-usage.repository'
import { LlmUsage } from '#usage/domain/llm-usage.model'

export class LlmUsageService extends Context.Service<
  LlmUsageService,
  {
    readonly create: (usage: typeof LlmUsage.jsonCreate.Type) => Effect.Effect<LlmUsage>
  }
>()('@app-template/application/usage/services/LlmUsageService', {
  make: Effect.gen(function* () {
    const usages = yield* LlmUsageRepository

    const create = Effect.fn('LlmUsageService.create')(function* (
      usage: typeof LlmUsage.jsonCreate.Type,
    ) {
      const { set, row } = yield* RowCodec.makeInsert(LlmUsage)(usage)

      yield* usages.insert(row)
      return new LlmUsage(set)
    })

    return { create }
  }),
}) {
  static readonly layerNoDeps = Layer.effect(this, this.make)
  static readonly layer = this.layerNoDeps.pipe(Layer.provide(LlmUsageRepository.layer))
}
