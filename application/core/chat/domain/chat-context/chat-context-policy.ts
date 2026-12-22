/** The checks of a chat's context, what its reply sends the model. */
export class ChatContextPolicy {
  /** A context is cut once its tokens pass this share of the limit. */
  static readonly cutShare = 0.8

  /** Whether a context of `tokensSize` is over its share of `tokensLimit`, so due a cut. */
  static readonly isOverLimit = (
    tokensSize: number,
    { tokensLimit }: { readonly tokensLimit: number },
  ): boolean => tokensSize > ChatContextPolicy.cutShare * tokensLimit
}
