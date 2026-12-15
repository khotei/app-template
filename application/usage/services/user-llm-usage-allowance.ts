import { Config, Context, Effect, Layer, Option } from 'effect'

import { type LlmUsageLimit, LlmUsageLimitFromUsd } from '#usage/domain/llm-usage-limit.model'

/** How much a user may spend in their period before an ask is refused: none bounds nothing. */
export class UserLlmUsageAllowance extends Context.Service<
  UserLlmUsageAllowance,
  Option.Option<LlmUsageLimit>
>()('@app-template/application/usage/services/UserLlmUsageAllowance') {
  /**
   * The owner's setting: none unless `USER_ALLOWANCE_ENABLED`, then `USER_ALLOWANCE_USD` in
   * dollars, both read as it is built, so a Lambda's init reads them at the plan and Alchemy's
   * config hook binds the deployer's into it.
   */
  static readonly layerFromConfig = Layer.effect(
    this,
    Effect.gen(function* () {
      const enabled = yield* Config.Boolean('USER_ALLOWANCE_ENABLED').pipe(
        Config.withDefault(false),
      )
      if (!enabled) return Option.none()

      const limit = yield* Config.schema(LlmUsageLimitFromUsd, 'USER_ALLOWANCE_USD')
      return Option.some(limit)
    }),
  )
}
