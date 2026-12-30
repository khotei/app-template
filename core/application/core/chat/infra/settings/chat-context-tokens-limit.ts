import { Context } from 'effect'

import { maxContextTokens } from '@app-template/domain/chat'

/**
 * The tokens a chat's context may hold, the domain's `maxContextTokens`; only a test provides
 * another, lower, to compact a small chat's context.
 */
export const ChatContextTokensLimit = Context.Reference<number>(
  '@app-template/core/application/core/chat/infra/settings/ChatContextTokensLimit',
  { defaultValue: () => maxContextTokens },
)
