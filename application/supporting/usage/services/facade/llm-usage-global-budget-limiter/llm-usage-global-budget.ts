import { Config, Context, Layer, Option, Schema } from 'effect'

import {
  type LlmUsageLimit,
  LlmUsageLimitFromUsd,
} from '#usage/domain/llm-usage-limit/llm-usage-limit.model'

/**
 * The owner's two keys, one of two shapes: off (`false` or unset, the dollars never read) or on
 * (`true`), whose dollars are then required, so a toggle on without them fails at start.
 */
const LlmUsageGlobalBudgetEnv = Schema.Union([
  Schema.Struct({ GLOBAL_BUDGET_PER_DAY_ENABLED: Schema.optional(Schema.Literal(false)) }),
  Schema.Struct({
    GLOBAL_BUDGET_PER_DAY_ENABLED: Schema.Literal(true),
    GLOBAL_BUDGET_PER_DAY_USD: LlmUsageLimitFromUsd,
  }),
])

/** What all users together may spend in a term before an ask is refused: none bounds nothing. */
export class LlmUsageGlobalBudget extends Context.Service<
  LlmUsageGlobalBudget,
  Option.Option<LlmUsageLimit>
>()(
  '@app-template/application/supporting/usage/services/facade/llm-usage-global-budget-limiter/LlmUsageGlobalBudget',
) {
  /** None unless `GLOBAL_BUDGET_PER_DAY_ENABLED` is `true`, then `GLOBAL_BUDGET_PER_DAY_USD`. */
  static readonly layerFromConfig = Layer.effect(
    this,
    Config.schema(LlmUsageGlobalBudgetEnv).pipe(
      Config.map((env) =>
        'GLOBAL_BUDGET_PER_DAY_USD' in env
          ? Option.some(env.GLOBAL_BUDGET_PER_DAY_USD)
          : Option.none(),
      ),
    ),
  )
}
