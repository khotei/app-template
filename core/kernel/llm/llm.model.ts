import { Data } from 'effect'

export type { LlmRequestUsage } from '#kernel/llm/llm-request-usage'
export { LlmUsageMeter, type LlmUsageMeterShape } from '#kernel/llm/llm-usage-meter'

/**
 * No answer came, and the call asks for none again: it has spent the retries it names, if any, or
 * knows none would help. `message` is operator detail.
 */
export class LlmError extends Data.TaggedError('LlmError')<{ readonly message: string }> {}
