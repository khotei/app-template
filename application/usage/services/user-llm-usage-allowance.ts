import { Context, Option } from 'effect'

import type { LlmUsageLimit } from '#usage/domain/llm-usage-totals.model'

/**
 * How much a user may spend in their period before an ask is refused: none, the default, bounds
 * nothing; the api's layer gives the owner's setting.
 */
export const UserLlmUsageAllowance = Context.Reference<Option.Option<LlmUsageLimit>>(
  '@app-template/application/usage/services/UserLlmUsageAllowance',
  { defaultValue: () => Option.none() },
)
