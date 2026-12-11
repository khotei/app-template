import { Data } from 'effect'

/**
 * No answer came, and no further request would bring one: `LlmCall.ask` has spent its retries or
 * knows none would help. `message` is operator detail.
 */
export class LlmError extends Data.TaggedError('LlmError')<{ readonly message: string }> {}
