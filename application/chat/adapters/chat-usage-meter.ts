import type { Types } from 'effect'

import type { LlmUsage } from '@app-template/application/usage/contract'
import { LlmUsageMeter } from '@app-template/kernel/llm/model'

/** Whom a chat's calls to the language model are billed to, and what for. */
export type ChatUsageCaller = Types.Simplify<Pick<LlmUsage, 'userId' | 'purpose'>>

/**
 * Bills the language model's requests of a chat's calls to the user they serve, for its purpose;
 * a call nested inside, billed to another caller, goes to its own.
 */
export class ChatUsageMeter extends LlmUsageMeter.Class<ChatUsageMeter, ChatUsageCaller>()(
  '@app-template/application/chat/adapters/ChatUsageMeter',
) {}
