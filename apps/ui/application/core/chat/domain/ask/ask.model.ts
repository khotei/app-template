import { Schema } from 'effect'

import { ChatNotFoundError } from '#chat/domain/chat/chat.model'
import { RunActiveError } from '#chat/domain/run/run.model'

/** The user's spend reached their limit. */
export class LlmUsageLimitReachedError extends Schema.TaggedError<LlmUsageLimitReachedError>()(
  'LlmUsageLimitReachedError',
  {},
) {}

/** Every user's spend together reached the global budget. */
export class LlmUsageGlobalBudgetReachedError extends Schema.TaggedError<LlmUsageGlobalBudgetReachedError>()(
  'LlmUsageGlobalBudgetReachedError',
  {},
) {}

/** The user has as many active Runs as their limit. */
export class RunLimitReachedError extends Schema.TaggedError<RunLimitReachedError>()(
  'RunLimitReachedError',
  {},
) {}

/** A question a limit refused, in a new chat or in one there is. */
export const AskLimitError = Schema.Union([
  LlmUsageGlobalBudgetReachedError,
  LlmUsageLimitReachedError,
  RunLimitReachedError,
])
export type AskLimitError = typeof AskLimitError.Type

/** A question not taken in a chat there is. */
export const AskRefusedError = Schema.Union([AskLimitError, ChatNotFoundError, RunActiveError])
export type AskRefusedError = typeof AskRefusedError.Type
