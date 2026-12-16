import { Context, Effect } from 'effect'

import { type LlmRequestUsage, LlmRequestUsageRecorder } from '#kernel/llm/llm-request-usage'

/** A meter of the language model's requests for one kind of owner. */
export interface LlmUsageMeterShape<Owner> {
  /** Bills each request the model's calls under `calls` send to `owner`, as its implementation records it. */
  readonly billTo: (
    owner: Owner,
  ) => <A, E, R>(calls: Effect.Effect<A, E, R>) => Effect.Effect<A, E, R>
}

/**
 * The language model's requests billed to an owner a module names: a module extends `Class` with
 * its owner's type, and the app that runs it implements the tag by `make`, over how one owner's
 * request is recorded.
 */
export class LlmUsageMeter {
  /**
   * A meter's tag for one kind of owner, which a module extends, as `MessageQueue.Class` is:
   * `class <Name>UsageMeter extends LlmUsageMeter.Class<<Name>UsageMeter, <Owner>>()('<key>') {}`.
   */
  static readonly Class =
    <Self, Owner>() =>
    (key: string) =>
      Context.Service<Self, LlmUsageMeterShape<Owner>>()(key)

  /** An implementation from how one owner's request usage is recorded. */
  static readonly make = <Owner>(
    record: (owner: Owner, usage: LlmRequestUsage) => Effect.Effect<void>,
  ): LlmUsageMeterShape<Owner> => ({
    billTo: (owner) => LlmUsageMeter.withRequestUsageRecorder((usage) => record(owner, usage)),
  })

  /**
   * Runs `self` with `record` called for each request its model calls send, answered or not; a
   * call outside it records nothing.
   */
  static readonly withRequestUsageRecorder =
    (record: (usage: LlmRequestUsage) => Effect.Effect<void>) =>
    <A, E, R>(self: Effect.Effect<A, E, R>): Effect.Effect<A, E, R> =>
      Effect.provideService(self, LlmRequestUsageRecorder, record)
}
