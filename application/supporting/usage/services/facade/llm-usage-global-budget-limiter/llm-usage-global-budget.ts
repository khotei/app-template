import { Config, Context, Layer, type Option } from 'effect'

import { ConfigToggle } from '@app-template/packages/config'

import {
  type LlmUsageLimit,
  LlmUsageLimitFromUsd,
} from '#usage/domain/llm-usage-limit/llm-usage-limit.model'

/** What all users together may spend in a term before an ask is refused: none bounds nothing. */
export class LlmUsageGlobalBudget extends Context.Service<
  LlmUsageGlobalBudget,
  Option.Option<LlmUsageLimit>
>()(
  '@app-template/application/supporting/usage/services/facade/llm-usage-global-budget-limiter/LlmUsageGlobalBudget',
) {
  /**
   * The owner's two keys, `GLOBAL_BUDGET_PER_DAY_USD` required once
   * `GLOBAL_BUDGET_PER_DAY_ENABLED` is `true`.
   */
  static readonly layerFromConfig = Layer.effect(
    this,
    ConfigToggle.build(
      'GLOBAL_BUDGET_PER_DAY_ENABLED',
      Config.schema(LlmUsageLimitFromUsd, 'GLOBAL_BUDGET_PER_DAY_USD'),
    ),
  )
}
