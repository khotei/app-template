import type { Types } from 'effect'

import type { RunUsage } from '#chat/domain/run/run.model'

/** The usage of a reply as its context's size reads it: its prompt's tokens and its output's. */
type ContextUsage = Types.Simplify<Pick<RunUsage, 'outputTokens' | 'promptTokens'>>

/** The checks of a chat's context, what its reply sends the model. */
export class ChatContextPolicy {
  /** A context is cut once its tokens pass this share of the limit. */
  static readonly cutShare = 0.8

  /** The tokens a context held at the reply `usage` counts: its prompt's with its reply's. */
  static readonly buildUsageTokensSize = ({ promptTokens, outputTokens }: ContextUsage): number =>
    promptTokens + outputTokens

  /**
   * Whether the context a reply's `usage` counts is over its share of `tokensLimit`, so due a
   * cut.
   */
  static readonly isOverLimit = (
    usage: ContextUsage,
    { tokensLimit }: { readonly tokensLimit: number },
  ): boolean =>
    ChatContextPolicy.buildUsageTokensSize(usage) > ChatContextPolicy.cutShare * tokensLimit
}
