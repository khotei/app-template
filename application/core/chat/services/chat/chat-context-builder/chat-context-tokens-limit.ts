import { Context } from 'effect'

/**
 * The tokens a chat's context may hold: at most the reply model's context window, lower to cut a
 * chat's context sooner; a test provides its own.
 */
export const ChatContextTokensLimit = Context.Reference<number>(
  '@app-template/application/core/chat/services/chat/chat-context-builder/ChatContextTokensLimit',
  { defaultValue: () => 1_000_000 },
)
