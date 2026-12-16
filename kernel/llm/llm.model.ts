import { Data } from 'effect'

export type { LlmRequestUsage } from '#kernel/llm/llm-request-usage'
export { LlmUsageMeter, type LlmUsageMeterShape } from '#kernel/llm/llm-usage-meter'

/**
 * No answer came, and no further request would bring one: `LlmCall.ask` has spent its retries or
 * knows none would help. `message` is operator detail.
 */
export class LlmError extends Data.TaggedError('LlmError')<{ readonly message: string }> {}
