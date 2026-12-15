import { Config, Context, Layer, Option, Schema } from 'effect'

import { type LlmUsageLimit, LlmUsageLimitFromUsd } from '#usage/domain/llm-usage-limit.model'

/**
 * The owner's two keys, one of two shapes: off (`false` or unset, the dollars never read) or on
 * (`true`), whose dollars are then required, so a toggle on without them fails at start.
 */
const UserLlmUsageAllowanceEnv = Schema.Union([
  Schema.Struct({ USER_ALLOWANCE_ENABLED: Schema.optional(Schema.Literal(false)) }),
  Schema.Struct({
    USER_ALLOWANCE_ENABLED: Schema.Literal(true),
    USER_ALLOWANCE_USD: LlmUsageLimitFromUsd,
  }),
])

/** How much a user may spend in their period before an ask is refused: none bounds nothing. */
export class UserLlmUsageAllowance extends Context.Service<
  UserLlmUsageAllowance,
  Option.Option<LlmUsageLimit>
>()('@app-template/application/supporting/usage/services/UserLlmUsageAllowance') {
  /**
   * The owner's setting: none unless `USER_ALLOWANCE_ENABLED` is `true`, then
   * `USER_ALLOWANCE_USD` in dollars, read as it is built, so a Lambda's init reads them at the
   * plan and Alchemy's config hook binds the deployer's into it.
   */
  static readonly layerFromConfig = Layer.effect(
    this,
    Config.schema(UserLlmUsageAllowanceEnv).pipe(
      Config.map((env) =>
        'USER_ALLOWANCE_USD' in env ? Option.some(env.USER_ALLOWANCE_USD) : Option.none(),
      ),
    ),
  )
}
