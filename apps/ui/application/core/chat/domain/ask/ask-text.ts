import type { AskRefusedError } from '#chat/domain/ask/ask.model'

const refusals = {
  ChatNotFoundError: 'The chat does not exist.',
  LlmUsageGlobalBudgetReachedError: 'The budget all users share is spent.',
  LlmUsageLimitReachedError: 'Your limit is reached.',
  RunActiveError: 'The assistant was still replying.',
  RunLimitReachedError: 'Too many of your messages wait for a reply.',
} as const satisfies Record<AskRefusedError['_tag'], string>

/** What a user reads of a question they ask. */
export class AskText {
  static readonly tooLong = 'The message is too long.'

  static readonly notSent = 'Your message was not sent.'

  /** What stands where an ask ended with no word from the api whether it took it. */
  static readonly lost = 'Your message may have been sent.'

  /** What stands where the form would when a bug broke it. */
  static readonly broken = 'No message can be sent now.'

  static readonly buildRefusal = ({ _tag }: Pick<AskRefusedError, '_tag'>): string =>
    `${AskText.notSent} ${refusals[_tag]}`
}
