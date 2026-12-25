import { Config, Context, Layer, type Option } from 'effect'

import { ConfigToggle } from '@app-template/packages/config'

import {
  type LlmUsageLimit,
  LlmUsageLimitFromUsd,
} from '#usage/domain/llm-usage-limit/llm-usage-limit.model'

/** How much a user may spend in their period before an ask is refused: none bounds nothing. */
export class UserLlmUsageLimit extends Context.Service<
  UserLlmUsageLimit,
  Option.Option<LlmUsageLimit>
>()(
  '@app-template/application/supporting/usage/services/facade/user-llm-usage-calculator/UserLlmUsageLimit',
) {
  /**
   * The owner's two keys, `USER_SPEND_LIMIT_USD` required once `USER_SPEND_LIMIT_ENABLED` is
   * `true`. The toggle, and the dollars once it is on, are read as the layer is built, so a
   * Lambda's init reads them at the plan and Alchemy's config hook binds the deployer's into it.
   */
  static readonly layerFromConfig = Layer.effect(
    this,
    ConfigToggle.build(
      'USER_SPEND_LIMIT_ENABLED',
      Config.schema(LlmUsageLimitFromUsd, 'USER_SPEND_LIMIT_USD'),
    ),
  )
}
