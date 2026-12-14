import { Context, type Types } from 'effect'

import type { LlmUsage } from '#usage/domain/llm-usage.model'

/**
 * Whom a language model's calls are billed to, and what for: provided around the calls with
 * `Effect.provideService`, read where each attempt is recorded.
 *
 * No signature requires it, as the library's client hides it below `createMessage`, the way
 * Anthropic's request `Config` is read; a call with none provided dies where it is recorded.
 */
export class LlmCaller extends Context.Service<
  LlmCaller,
  Types.Simplify<Pick<LlmUsage, 'userId' | 'purpose'>>
>()('@app-template/application/usage/domain/LlmCaller') {}
