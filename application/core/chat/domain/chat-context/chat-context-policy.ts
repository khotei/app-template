import type { Types } from 'effect'

import type { RunUsage } from '#chat/domain/run/run.model'

/**
 * The tokens a chat's context may hold: at most the reply model's context window, lower to compact
 * a chat's context sooner.
 */
export const maxContextTokens = 1_000_000

/** The usage of a reply as its context's size reads it: its prompt's tokens and its output's. */
export type ContextUsage = Types.Simplify<Pick<RunUsage, 'outputTokens' | 'promptTokens'>>

/** The checks of a chat's context, what its reply sends the model. */
export class ChatContextPolicy {
  /** A context is compacted once its tokens pass this share of the limit. */
  static readonly compactionDueShare = 0.8

  /** The tokens a context held at the reply `usage` counts: its prompt's with its reply's. */
  static readonly buildSize = ({ promptTokens, outputTokens }: ContextUsage): number =>
    promptTokens + outputTokens

  /**
   * Whether the context a reply's `usage` counts is over its share of `tokensLimit`, so due a
   * compaction.
   */
  static readonly isCompactionDue = (
    usage: ContextUsage,
    { tokensLimit }: { readonly tokensLimit: number },
  ): boolean =>
    ChatContextPolicy.buildSize(usage) > ChatContextPolicy.compactionDueShare * tokensLimit
}
