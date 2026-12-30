import { Context } from 'effect'

import { maxContextTokens } from '#chat/domain/chat-context/chat-context-policy'

/**
 * The tokens a chat's context may hold, the domain's `maxContextTokens`; only a test provides
 * another, lower, to compact a small chat's context.
 */
export const ChatContextTokensLimit = Context.Reference<number>(
  '@app-template/application/core/chat/infra/settings/ChatContextTokensLimit',
  { defaultValue: () => maxContextTokens },
)
