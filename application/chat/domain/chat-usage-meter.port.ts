import { Context, type Effect, type Types } from 'effect'

import type { LlmUsage } from '@app-template/application/usage/contract'

/** Whom a chat's calls to the language model are billed to, and what for. */
export type ChatUsageCaller = Types.Simplify<Pick<LlmUsage, 'userId' | 'purpose'>>

/** Bills the language model's requests of a chat's calls to the user they serve. */
export class ChatUsageMeter extends Context.Service<
  ChatUsageMeter,
  {
    /**
     * `calls`, each request the language model's calls under them send billed to `caller`'s user
     * for its purpose; a call nested inside, billed to another caller, goes to its own.
     */
    readonly billTo: (
      caller: ChatUsageCaller,
    ) => <A, E, R>(calls: Effect.Effect<A, E, R>) => Effect.Effect<A, E, R>
  }
>()('@app-template/application/chat/domain/ChatUsageMeter') {}
