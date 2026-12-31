import { maxMessageLength } from '@app-template/domain/chat'

import { MessageLength } from '#chat/domain/message/message.util'

/** By the api's error, its `_tag`. */
const refusals = {
  ChatNotFoundError: 'The chat does not exist.',
  LlmUsageGlobalBudgetReachedError: 'The budget all users share is spent.',
  LlmUsageLimitReachedError: 'Your limit is reached.',
  RunActiveError: 'The assistant was still replying.',
  RunLimitReachedError: 'Too many of your messages wait for a reply.',
}

// In the words' own language, never the reader's.
const lengthFormat = new Intl.NumberFormat('en')

/** What a user reads of a question they ask. */
export class AskText {
  static readonly notSent = 'Your message was not sent.'

  /** What stands where an ask ended with no word from the api whether it took it. */
  static readonly lost = 'Your message may have been sent.'

  /** What stands where the form would when a bug broke it. */
  static readonly broken = 'No message can be sent now.'

  /** How long a text is, of how long it may be. */
  static readonly buildLength = (text: string): string =>
    `${lengthFormat.format(MessageLength.build(text))} / ${lengthFormat.format(maxMessageLength)}`

  static readonly buildRefusal = ({ _tag }: { readonly _tag: keyof typeof refusals }): string =>
    `${AskText.notSent} ${refusals[_tag]}`
}
